"""
Provider Health & Diagnostics Tracker.

Records sanitized per-provider runtime telemetry (connectivity, auth failures,
rate limits, timeout errors, and last successful request) without ever exposing
secret credentials or API keys.
"""

import re
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from typing import Any, Dict, Optional


_SECRET_PATTERNS = [
    re.compile(r"(Bearer\s+)[A-Za-z0-9\-\._~\+\/]+=*", re.IGNORECASE),
    re.compile(r"([?&]key=)[^&\s]+", re.IGNORECASE),
    re.compile(r"\b(sk-[A-Za-z0-9\-_]{8,}|AIza[A-Za-z0-9\-_]{10,}|xai-[A-Za-z0-9\-_]{8,}|tvly-[A-Za-z0-9\-_]{8,}|BSA[A-Za-z0-9\-_]{8,})\b"),
]


def sanitize_diagnostic_message(text: str) -> str:
    cleaned = str(text or "").strip()
    for pat in _SECRET_PATTERNS:
        if pat.groups >= 1 and ("Bearer" in pat.pattern or "key=" in pat.pattern):
            cleaned = pat.sub(r"\1[REDACTED]", cleaned)
        else:
            cleaned = pat.sub("[REDACTED]", cleaned)
    return cleaned[:260]


@dataclass
class ProviderHealthRecord:
    provider: str
    connectivity: str = "unknown"  # unknown | reachable | unreachable | unconfigured
    total_requests: int = 0
    successful_requests: int = 0
    auth_failures: int = 0
    rate_limits: int = 0
    timeout_errors: int = 0
    connectivity_errors: int = 0
    other_errors: int = 0
    last_success_at: Optional[str] = None
    last_success_model: Optional[str] = None
    last_latency_ms: Optional[float] = None
    last_error_type: Optional[str] = None
    last_error_status: Optional[int] = None
    last_error_message: Optional[str] = None
    last_error_at: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


class ProviderDiagnosticsTracker:
    SUPPORTED_PROVIDERS = ("google", "openai", "anthropic", "xai", "compatible")

    def __init__(self) -> None:
        self._records: Dict[str, ProviderHealthRecord] = {
            p: ProviderHealthRecord(provider=p) for p in self.SUPPORTED_PROVIDERS
        }

    def _get(self, provider: str) -> ProviderHealthRecord:
        if provider not in self._records:
            self._records[provider] = ProviderHealthRecord(provider=provider)
        return self._records[provider]

    def reset(self) -> None:
        self._records = {
            p: ProviderHealthRecord(provider=p) for p in self.SUPPORTED_PROVIDERS
        }

    def record_success(self, provider: str, model_id: str, latency_ms: float) -> None:
        rec = self._get(provider)
        rec.total_requests += 1
        rec.successful_requests += 1
        rec.connectivity = "reachable"
        rec.last_success_at = datetime.now(timezone.utc).isoformat()
        rec.last_success_model = model_id
        rec.last_latency_ms = round(float(latency_ms), 1)

    def record_failure(
        self,
        provider: str,
        error_type: str,
        message: str,
        status_code: Optional[int] = None,
    ) -> None:
        rec = self._get(provider)
        rec.total_requests += 1
        rec.last_error_type = error_type
        rec.last_error_status = status_code
        rec.last_error_message = sanitize_diagnostic_message(message)
        rec.last_error_at = datetime.now(timezone.utc).isoformat()

        if error_type == "auth_failure":
            rec.auth_failures += 1
            rec.connectivity = "reachable"  # Endpoint responded (rejected credentials)
        elif error_type == "rate_limit":
            rec.rate_limits += 1
            rec.connectivity = "reachable"
        elif error_type == "timeout":
            rec.timeout_errors += 1
            rec.connectivity = "unreachable"
        elif error_type == "connectivity":
            rec.connectivity_errors += 1
            rec.connectivity = "unreachable"
        else:
            rec.other_errors += 1

    def record_probe(
        self,
        provider: str,
        configured: bool,
        valid: bool,
        status_code: Optional[int],
        message: str,
    ) -> None:
        rec = self._get(provider)
        if not configured:
            rec.connectivity = "unconfigured"
            return
        if valid:
            rec.connectivity = "reachable"
            return
        rec.last_error_status = status_code
        rec.last_error_message = sanitize_diagnostic_message(message)
        rec.last_error_at = datetime.now(timezone.utc).isoformat()
        if status_code in (401, 403):
            rec.last_error_type = "auth_failure"
            rec.connectivity = "reachable"
        elif status_code == 429:
            rec.last_error_type = "rate_limit"
            rec.connectivity = "reachable"
        else:
            rec.last_error_type = "connectivity"
            rec.connectivity = "unreachable"

    def snapshot(self) -> Dict[str, Dict[str, Any]]:
        return {p: self._get(p).to_dict() for p in self.SUPPORTED_PROVIDERS}


provider_diagnostics = ProviderDiagnosticsTracker()
