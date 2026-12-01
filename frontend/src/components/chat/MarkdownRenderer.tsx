'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { Check, Copy, Play, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

interface MarkdownRendererProps {
  content: string;
}

const CodeBlock: React.FC<{ language?: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<{
    success: boolean;
    stdout: string;
    stderr: string;
    execution_ms: number;
    generated_files?: Array<{ file_name: string; url: string; extension: string }>;
  } | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const isPython = language === 'python' || language === 'py';

  const handleRunPython = async () => {
    setIsRunning(true);
    setRunResult(null);
    try {
      const res = await api.post<any>('/api/v1/tools/python', { code });
      setRunResult(res);
    } catch (err: any) {
      setRunResult({
        success: false,
        stdout: '',
        stderr: err?.message || 'Execution failed',
        execution_ms: 0,
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-hairline-light-strong dark:border-hairline-dark-strong bg-[#131519] text-[#F1F3F5]">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#1B1E24] border-b border-white/10 text-[11px] text-[#A2A8B2]">
        <span className="font-mono lowercase">{language || 'code'}</span>
        <div className="flex items-center gap-2">
          {isPython && (
            <button
              type="button"
              onClick={handleRunPython}
              disabled={isRunning}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors disabled:opacity-50"
            >
              {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
              <span>{isRunning ? 'Running' : 'Run Python'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 text-[#D4D8DF] transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed">
        <code>{code}</code>
      </pre>

      {runResult && (
        <div className="border-t border-white/10 bg-[#0D0E11] px-3.5 py-2.5 text-xs space-y-2">
          <div className="flex items-center justify-between text-[10.5px] text-[#9CA3AF]">
            <span>Sandbox {runResult.success ? 'succeeded' : 'failed'}</span>
            <span>{runResult.execution_ms} ms</span>
          </div>
          {runResult.stdout && (
            <pre className="text-emerald-300 font-mono text-[11px] whitespace-pre-wrap overflow-x-auto">
              {runResult.stdout}
            </pre>
          )}
          {runResult.stderr && (
            <pre className="text-rose-400 font-mono text-[11px] whitespace-pre-wrap overflow-x-auto">
              {runResult.stderr}
            </pre>
          )}
          {runResult.generated_files && runResult.generated_files.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {runResult.generated_files.map((gf) =>
                ['png', 'jpg', 'jpeg', 'svg'].includes(gf.extension) ? (
                  <img
                    key={gf.url}
                    src={gf.url}
                    alt={gf.file_name}
                    className="max-h-56 rounded-lg border border-white/10 bg-white"
                  />
                ) : (
                  <a
                    key={gf.url}
                    href={gf.url}
                    download={gf.file_name}
                    className="text-[11px] underline text-blue-300"
                  >
                    Download {gf.file_name}
                  </a>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="lumine-markdown text-[13.5px] leading-relaxed text-ink-primary dark:text-ink-dark space-y-2.5 break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-base font-display font-semibold mt-3 mb-1.5 text-ink-primary dark:text-ink-dark">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-[15px] font-display font-semibold mt-3 mb-1 text-ink-primary dark:text-ink-dark">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold mt-2.5 mb-1 text-ink-primary dark:text-ink-dark">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-brand-clay pl-3 py-0.5 text-ink-secondary dark:text-ink-secondary-dark italic">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-clay hover:underline underline-offset-2 font-medium"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-2 rounded-xl border border-hairline-light dark:border-hairline-dark">
              <table className="w-full text-xs border-collapse">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="bg-canvas-light-subtle dark:bg-surface-dark-elevated px-3 py-2 text-left font-semibold border-b border-hairline-light dark:border-hairline-dark">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-b border-hairline-light/70 dark:border-hairline-dark/70 font-tabular">
              {children}
            </td>
          ),
          code: ({ className, children }) => {
            const match = /language-(\w+)/.exec(className || '');
            const text = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || text.includes('\n');
            if (isBlock) {
              return <CodeBlock language={match?.[1]} code={text} />;
            }
            return (
              <code className="px-1.5 py-0.5 rounded bg-canvas-light-subtle dark:bg-surface-dark-elevated font-mono text-[12px] text-ink-primary dark:text-ink-dark">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
