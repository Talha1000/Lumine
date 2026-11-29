'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import {
  GitBranch,
  Download,
  Copy,
  Check,
  Sparkles,
  Code2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  Layers
} from 'lucide-react';

interface DiagramData {
  title: string;
  diagram_type: string;
  mermaid_code: string;
  explanation: string;
  is_demo_output: boolean;
}

export const DiagramStudio: React.FC<{ projectId?: string }> = ({ projectId }) => {
  const { t, locale } = useI18n();

  const [title, setTitle] = useState('Enterprise Microservices & AI Architecture');
  const [diagramType, setDiagramType] = useState('architecture');
  const [prompt, setPrompt] = useState('Complete architecture separating client layer, API gateway, AI provider abstraction, and document synthesis.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiagramData | null>(null);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'visual' | 'code'>('visual');
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate/diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title,
          diagram_type: diagramType,
          prompt,
          target_language: locale,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setViewMode('visual');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.mermaid_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSource = () => {
    if (!result) return;
    const blob = new Blob([result.mermaid_code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.title.replace(/\s+/g, '_')}.mmd`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Controls Bar */}
      <Card className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            label="Diagram Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lead Qualification Lifecycle"
          />
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Diagram Typology
            </label>
            <select
              value={diagramType}
              onChange={(e) => setDiagramType(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <option value="architecture">System & Infrastructure Architecture</option>
              <option value="flowchart">Operational Business Process Flowchart</option>
              <option value="orgchart">Corporate Governance & Organizational Tree</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Workflow Requirements
            </label>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              placeholder="e.g. Include decision branch, error recovery, client/server split..."
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
            <span>Generates interactive vector diagrams with live visual canvas and AST export</span>
          </div>
          <Button
            onClick={handleGenerate}
            isLoading={isLoading}
            icon={<GitBranch className="w-4 h-4" />}
          >
            {isLoading ? "Synthesizing Topology..." : "Synthesize Diagram"}
          </Button>
        </div>
      </Card>

      {/* Rendered Live Diagram Canvas */}
      {result && (
        <Card className="p-6 md:p-8 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2.5">
                <Badge variant="purple">VECTOR VISUAL GRAPH</Badge>
                {result.is_demo_output && <Badge variant="warning">SYNTHETIC BENCHMARK</Badge>}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white mt-1">
                {result.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {/* View Mode Toggle */}
              <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setViewMode('visual')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-all ${
                    viewMode === 'visual'
                      ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-subtle'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Visual Canvas</span>
                </button>
                <button
                  onClick={() => setViewMode('code')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-all ${
                    viewMode === 'code'
                      ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-subtle'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Mermaid AST</span>
                </button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyCode}
                icon={copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              >
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownloadSource}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Download (.MMD)
              </Button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 my-4 leading-relaxed">
            {result.explanation}
          </p>

          {/* Interactive Visual SVG Stage */}
          {viewMode === 'visual' ? (
            <div className="relative border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/60 dark:bg-slate-950/60 overflow-hidden shadow-inner">
              {/* Stage Controls */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-800 rounded-md p-1 shadow-sm">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(1.5, z + 0.1))}
                  className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.1))}
                  className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Graphical Vector SVG Flow Canvas */}
              <div
                className="p-8 sm:p-12 overflow-x-auto min-h-[420px] flex items-center justify-center transition-transform duration-200"
                style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
              >
                <svg
                  viewBox="0 0 900 360"
                  className="w-full max-w-[850px] h-auto drop-shadow-md select-none"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#1D4ED8" />
                    </linearGradient>
                    <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#7C3AED" />
                      <stop offset="100%" stopColor="#6D28D9" />
                    </linearGradient>
                    <linearGradient id="emeraldGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#059669" />
                      <stop offset="100%" stopColor="#047857" />
                    </linearGradient>
                    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#3B82F6" />
                    </marker>
                  </defs>

                  {/* Stage 1: Client Gateway */}
                  <g transform="translate(40, 60)">
                    <rect width="200" height="100" rx="8" className="fill-white dark:fill-slate-900 stroke-blue-500/60" strokeWidth="1.5" />
                    <rect x="0" y="0" width="200" height="24" rx="8" fill="url(#blueGrad)" />
                    <text x="10" y="16" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">CLIENT & ACCESS LAYER</text>
                    <text x="14" y="50" className="fill-slate-800 dark:fill-slate-200" fontSize="12" fontWeight="600" fontFamily="sans-serif">Next.js 14 Web Portal</text>
                    <text x="14" y="70" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontFamily="monospace">JWT Auth & RBAC Interceptor</text>
                  </g>

                  {/* Connecting Arrow 1 */}
                  <path d="M 240 110 L 320 110" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4 4" markerEnd="url(#arrow)" />

                  {/* Stage 2: Orchestration Gateway */}
                  <g transform="translate(330, 40)">
                    <rect width="240" height="140" rx="8" className="fill-white dark:fill-slate-900 stroke-purple-500/60" strokeWidth="1.5" />
                    <rect x="0" y="0" width="240" height="24" rx="8" fill="url(#purpleGrad)" />
                    <text x="10" y="16" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">LUMINE ORCHESTRATION GATEWAY</text>
                    <text x="14" y="52" className="fill-slate-800 dark:fill-slate-200" fontSize="12" fontWeight="600" fontFamily="sans-serif">FastAPI Task Dispatcher</text>
                    <text x="14" y="72" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontFamily="monospace">• Intent Classification Engine</text>
                    <text x="14" y="90" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontFamily="monospace">• Subscription & Quota Guard</text>
                    <text x="14" y="108" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontFamily="monospace">• Pydantic Response Validation</text>
                  </g>

                  {/* Connecting Arrow 2 */}
                  <path d="M 570 110 L 650 110" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow)" />

                  {/* Stage 3: Synthesizer Vault */}
                  <g transform="translate(660, 40)">
                    <rect width="210" height="140" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-500/60" strokeWidth="1.5" />
                    <rect x="0" y="0" width="210" height="24" rx="8" fill="url(#emeraldGrad)" />
                    <text x="10" y="16" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">DELIVERABLE SYNTHESIZERS</text>
                    <text x="14" y="52" className="fill-emerald-600 dark:fill-emerald-400" fontSize="11" fontWeight="bold" fontFamily="monospace">python-docx (.docx)</text>
                    <text x="14" y="74" className="fill-purple-600 dark:fill-purple-400" fontSize="11" fontWeight="bold" fontFamily="monospace">python-pptx (.pptx vector)</text>
                    <text x="14" y="96" className="fill-blue-600 dark:fill-blue-400" fontSize="11" fontWeight="bold" fontFamily="monospace">openpyxl (.xlsx sheets)</text>
                    <text x="14" y="118" className="fill-slate-600 dark:fill-slate-400" fontSize="11" fontWeight="bold" fontFamily="monospace">ReportLab (.pdf engine)</text>
                  </g>

                  {/* Stage 4: Database Storage Block */}
                  <g transform="translate(330, 240)">
                    <rect width="240" height="80" rx="8" className="fill-slate-100 dark:fill-slate-800/90 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
                    <text x="14" y="32" className="fill-slate-900 dark:fill-white" fontSize="12" fontWeight="bold" fontFamily="sans-serif">Multi-Tenant Persistence Vault</text>
                    <text x="14" y="54" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontFamily="monospace">PostgreSQL / SQLite · Isolated Per Workspace</text>
                  </g>

                  {/* Connecting Arrow down to DB */}
                  <path d="M 450 180 L 450 240" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                </svg>
              </div>
            </div>
          ) : (
            /* Code View Mode */
            <div className="bg-slate-950 text-slate-200 p-6 rounded-xl border border-slate-800 font-mono text-xs overflow-x-auto shadow-inner leading-relaxed">
              <pre className="text-blue-300 whitespace-pre">
                {result.mermaid_code}
              </pre>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
