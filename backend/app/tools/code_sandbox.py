"""
Isolated Python Code Execution Sandbox & Safe Math Evaluator.

Runs user/model-requested Python code in a fresh temporary workspace directory
via subprocess with stripped environment variables, strict timeout, AST policy
checks, matplotlib non-interactive chart capture, and output capture.
"""

import ast
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import uuid
from dataclasses import dataclass, asdict
from typing import Any, Dict, List, Optional

from app.config import settings

FORBIDDEN_MODULES = {
    "subprocess",
    "socket",
    "urllib",
    "requests",
    "httpx",
    "aiohttp",
    "ctypes",
    "multiprocessing",
    "pty",
    "fcntl",
    "resource",
    "shutil",
    "webbrowser",
    "http",
    "ftplib",
    "smtplib",
    "telnetlib",
}

FORBIDDEN_CALLS = {
    "eval",
    "exec",
    "compile",
    "__import__",
    "breakpoint",
    "input",
    "system",
    "popen",
    "spawn",
}


@dataclass
class SandboxExecutionResult:
    success: bool
    stdout: str
    stderr: str
    exit_code: int
    execution_ms: float
    generated_files: List[Dict[str, str]]
    blocked_reason: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def audit_python_ast(code: str) -> Optional[str]:
    """Static AST guardrails against obvious sandbox escapes and host network calls."""
    try:
        tree = ast.parse(code)
    except SyntaxError as err:
        return f"Syntax error at line {err.lineno}: {err.msg}"

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root_mod = alias.name.split(".")[0]
                if root_mod in FORBIDDEN_MODULES:
                    return f"Module '{root_mod}' is blocked in the execution sandbox."
        elif isinstance(node, ast.ImportFrom):
            root_mod = (node.module or "").split(".")[0]
            if root_mod in FORBIDDEN_MODULES:
                return f"Module '{root_mod}' is blocked in the execution sandbox."
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in FORBIDDEN_CALLS:
                return f"Function '{node.func.id}()' is blocked in the execution sandbox."
            if isinstance(node.func, ast.Attribute) and node.func.attr in {"system", "popen", "remove", "unlink", "rmdir", "rmtree"}:
                return f"OS operation '.{node.func.attr}()' is blocked in the execution sandbox."
        elif isinstance(node, ast.Attribute) and node.attr.startswith("__") and node.attr in {
            "__subclasses__",
            "__globals__",
            "__builtins__",
            "__code__",
            "__import__",
        }:
            return f"Restricted attribute access '{node.attr}' is blocked."
    return None


def safe_eval_math(expression: str) -> Dict[str, Any]:
    """
    Deterministic, non-exec AST math evaluator with strict power exponent caps
    and zero access to builtins or globals.
    """
    import math

    allowed_funcs = {
        "abs": abs,
        "round": round,
        "min": min,
        "max": max,
        "sum": sum,
        "sqrt": math.sqrt,
        "log": math.log,
        "log10": math.log10,
        "exp": math.exp,
        "pow": pow,
        "ceil": math.ceil,
        "floor": math.floor,
        "sin": math.sin,
        "cos": math.cos,
        "tan": math.tan,
        "pi": math.pi,
        "e": math.e,
    }

    try:
        node = ast.parse(expression.strip(), mode="eval")
    except SyntaxError as err:
        return {"success": False, "error": f"Invalid mathematical syntax: {err.msg}"}

    def _eval(n: ast.AST) -> float | int:
        if isinstance(n, ast.Expression):
            return _eval(n.body)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return n.value
        if isinstance(n, ast.Name):
            if n.id in allowed_funcs and isinstance(allowed_funcs[n.id], (int, float)):
                return allowed_funcs[n.id]
            raise ValueError(f"Unknown symbol: {n.id}")
        if isinstance(n, ast.UnaryOp):
            val = _eval(n.operand)
            if isinstance(n.op, ast.UAdd):
                return +val
            if isinstance(n.op, ast.USub):
                return -val
            raise ValueError("Unsupported unary operator")
        if isinstance(n, ast.BinOp):
            left = _eval(n.left)
            right = _eval(n.right)
            if isinstance(n.op, ast.Add):
                return left + right
            if isinstance(n.op, ast.Sub):
                return left - right
            if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Mult):
                return left * right
            if isinstance(n.op, ast.Div):
                return left / right
            if isinstance(n.op, ast.FloorDiv):
                return left // right
            if isinstance(n.op, ast.Mod):
                return left % right
            if isinstance(n.op, ast.Pow):
                if abs(right) > 1000 or abs(left) > 10**6:
                    raise ValueError("Exponent magnitude exceeds safe calculation bounds")
                return left**right
            raise ValueError("Unsupported binary operator")
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name):
            fn = allowed_funcs.get(n.func.id)
            if not callable(fn):
                raise ValueError(f"Unauthorized function: {n.func.id}")
            args = [_eval(a) for a in n.args]
            return fn(*args)
        if isinstance(n, ast.List) or isinstance(n, ast.Tuple):
            return [_eval(el) for el in n.elts]  # type: ignore[return-value]
        raise ValueError(f"Disallowed expression node: {type(n).__name__}")

    try:
        value = _eval(node)
        return {"success": True, "expression": expression, "result": value}
    except Exception as exc:
        return {"success": False, "error": f"Calculation error: {exc}"}


def execute_python_sandbox(
    code: str,
    input_files: Optional[Dict[str, str]] = None,
    timeout_seconds: Optional[int] = None,
) -> SandboxExecutionResult:
    """
    Executes Python code in an isolated temp working directory subprocess.
    Optional `input_files` maps relative filenames -> host file paths to stage read-only copies.
    """
    t0 = time.perf_counter()
    timeout = timeout_seconds or settings.CODE_SANDBOX_TIMEOUT_SECONDS
    policy_error = audit_python_ast(code)
    if policy_error:
        return SandboxExecutionResult(
            success=False,
            stdout="",
            stderr=policy_error,
            exit_code=-1,
            execution_ms=round((time.perf_counter() - t0) * 1000, 1),
            generated_files=[],
            blocked_reason=policy_error,
        )

    with tempfile.TemporaryDirectory(prefix="lumine_sandbox_") as workdir:
        staged_names = set()
        if input_files:
            for rel_name, src_path in input_files.items():
                safe_name = os.path.basename(rel_name)
                if src_path and os.path.exists(src_path):
                    shutil.copy2(src_path, os.path.join(workdir, safe_name))
                    staged_names.add(safe_name)

        # Harness wraps user code cleanly to disable network socket module and enforce Agg matplotlib backend
        harness = (
            "import os, sys, socket\n"
            "def _blocked_socket(*a, **kw):\n"
            "    raise RuntimeError('Outbound network access is disabled inside the execution sandbox.')\n"
            "socket.socket = _blocked_socket\n"
            "try:\n"
            "    import matplotlib\n"
            "    matplotlib.use('Agg')\n"
            "except Exception:\n"
            "    pass\n"
        )
        script_path = os.path.join(workdir, "__lumine_exec.py")
        with open(script_path, "w", encoding="utf-8") as f:
            f.write(harness + "\n" + code)

        # Stripped environment: never forward API keys, SECRET_KEY, or DATABASE_URL
        safe_env = {
            "PATH": os.environ.get("PATH", ""),
            "SYSTEMROOT": os.environ.get("SYSTEMROOT", ""),
            "TEMP": workdir,
            "TMP": workdir,
            "PYTHONIOENCODING": "utf-8",
            "PYTHONNOUSERSITE": "1",
            "MPLBACKEND": "Agg",
            "MPLCONFIGDIR": workdir,
        }

        try:
            proc = subprocess.run(
                [sys.executable, "-I", script_path] if sys.platform != "win32" else [sys.executable, script_path],
                cwd=workdir,
                env=safe_env,
                capture_output=True,
                text=True,
                timeout=timeout,
            )
            generated: List[Dict[str, str]] = []
            for entry in sorted(os.listdir(workdir)):
                if entry == "__lumine_exec.py" or entry in staged_names or entry.startswith("."):
                    continue
                full_entry = os.path.join(workdir, entry)
                if not os.path.isfile(full_entry):
                    continue
                ext = os.path.splitext(entry)[1].lower()
                if ext in {".png", ".jpg", ".jpeg", ".svg", ".csv", ".json", ".txt"}:
                    out_name = f"sandbox_{uuid.uuid4().hex[:8]}_{re.sub(r'[^a-zA-Z0-9_.-]', '_', entry)}"
                    dest_path = os.path.join(settings.SANDBOX_DIR, out_name)
                    shutil.copy2(full_entry, dest_path)
                    generated.append(
                        {
                            "file_name": entry,
                            "stored_name": out_name,
                            "extension": ext.lstrip("."),
                            "url": f"/api/v1/files/sandbox/{out_name}",
                        }
                    )

            return SandboxExecutionResult(
                success=(proc.returncode == 0),
                stdout=(proc.stdout or "")[:8000],
                stderr=(proc.stderr or "")[:4000],
                exit_code=proc.returncode,
                execution_ms=round((time.perf_counter() - t0) * 1000, 1),
                generated_files=generated,
            )
        except subprocess.TimeoutExpired:
            return SandboxExecutionResult(
                success=False,
                stdout="",
                stderr=f"Execution timed out after {timeout}s.",
                exit_code=-1,
                execution_ms=round((time.perf_counter() - t0) * 1000, 1),
                generated_files=[],
                blocked_reason="timeout",
            )
        except Exception as exc:
            return SandboxExecutionResult(
                success=False,
                stdout="",
                stderr=f"Sandbox execution error: {exc}",
                exit_code=-1,
                execution_ms=round((time.perf_counter() - t0) * 1000, 1),
                generated_files=[],
            )
