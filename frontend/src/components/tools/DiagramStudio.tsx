'use client';

import React, { useState } from 'react';
import { api } from '../../lib/api';
import { MermaidViewer } from '../ui/MermaidViewer';
import {
  GitBranch,
  Download,
  Copy,
  Check,
  Code2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  ArrowRight,
  Loader2
} from 'lucide-react';

interface DiagramData {
  title: string;
  diagram_type: string;
  mermaid_code: string;
  explanation: string;
  is_demo_output: boolean;
}

export const DiagramStudio: React.FC<{ projectId?: string }> = ({ projectId }) => {
  const [title, setTitle] = useState('Enterprise Microservices & Cloud Architecture');
  const [diagramType, setDiagramType] = useState('architecture');
  const [prompt, setPrompt] = useState('Complete architecture separating client layer, API gateway, AI provider abstraction, and document synthesis.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiagramData | null>(null);
  const [editableCode, setEditableCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'visual' | 'code'>('visual');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [renderedSvg, setRenderedSvg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.post<DiagramData>('/api/v1/ai/generate/diagram', {
        project_id: projectId,
        title,
        diagram_type: diagramType,
        prompt,
        target_language: 'en',
      });
      setResult(data);
      setEditableCode(data.mermaid_code);
      setViewMode('visual');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to generate diagram.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = () => {
    const codeToCopy = editableCode || result?.mermaid_code || '';
    if (!codeToCopy) return;
    navigator.clipboard.writeText(codeToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSource = () => {
    const codeToDownload = editableCode || result?.mermaid_code || '';
    if (!codeToDownload || !result) return;
    const blob = new Blob([codeToDownload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.mmd`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSvg = () => {
    if (!renderedSvg || !result) return;
    const blob = new Blob([renderedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      
      {/* Parameter Box */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-5">
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
            <span className="font-medium text-sm text-neutral-900 dark:text-neutral-100">
              System Architecture & Flow Blueprint
            </span>
          </div>
          <span className="text-xs text-neutral-500">
            Vector SVG & Mermaid AST
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Diagram Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
              placeholder="e.g. Enterprise Microservices Architecture"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Topology Type
            </label>
            <select
              value={diagramType}
              onChange={(e) => setDiagramType(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
            >
              <option value="architecture">Microservices & Cloud Architecture</option>
              <option value="flowchart">Business Operational Flowchart</option>
              <option value="sequence">API Sequence & Event Communication</option>
              <option value="er_diagram">Database Entity Relationship Model (ERD)</option>
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
            System Requirements & Connections
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20 resize-none leading-relaxed"
            placeholder="Specify system components, integration endpoints, persistence vaults, and auth gateways..."
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-xs text-neutral-500">
            Renders scalable vector diagrams with zoom & code AST
          </span>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Mapping Topology...</span>
              </>
            ) : (
              <>
                <span>Generate Diagram</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Rendered Live Diagram Stage */}
      {result && (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm transition-all space-y-6">
          
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div>
              <span className="text-xs text-neutral-400 font-medium">VISUAL ARCHITECTURE</span>
              <h2 className="text-xl font-medium tracking-tight text-neutral-900 dark:text-white mt-0.5">
                {result.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {/* View Mode Toggle */}
              <div className="flex items-center p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                <button
                  onClick={() => setViewMode('visual')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                    viewMode === 'visual'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Visual Canvas</span>
                </button>
                <button
                  onClick={() => setViewMode('code')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                    viewMode === 'code'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Mermaid Code</span>
                </button>
              </div>

              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>

              <button
                onClick={handleDownloadSvg}
                disabled={!renderedSvg}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5 disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export SVG</span>
              </button>

              <button
                onClick={handleDownloadSource}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .MMD</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {result.explanation}
          </p>

          {/* Interactive Visual SVG Stage */}
          {viewMode === 'visual' ? (
            <div className="relative border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl bg-neutral-50/50 dark:bg-neutral-950/50 overflow-hidden">
              
              {/* Stage Controls */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-white/90 dark:bg-neutral-900/90 backdrop-blur border border-neutral-200 dark:border-neutral-800 rounded-xl p-1 shadow-sm">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(1.4, z + 0.1))}
                  className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.1))}
                  className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-white rounded-lg transition-colors"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Dynamic Vector Mermaid Canvas */}
              <div className="p-6 sm:p-10 overflow-x-auto min-h-[380px] flex items-center justify-center bg-white dark:bg-neutral-900 rounded-xl">
                <MermaidViewer
                  code={editableCode || result.mermaid_code}
                  zoomLevel={zoomLevel}
                  onSvgRendered={(svg) => setRenderedSvg(svg)}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 p-4 space-y-2">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-800 text-[11px] text-neutral-400 font-mono">
                <span>Mermaid AST Source (Live Editable)</span>
                <span>Edits update Visual View in real time</span>
              </div>
              <textarea
                value={editableCode}
                onChange={(e) => setEditableCode(e.target.value)}
                rows={14}
                className="w-full bg-transparent font-mono text-xs text-neutral-200 focus:outline-none resize-y leading-relaxed"
                placeholder="graph TD..."
              />
            </div>
          )}

        </div>
      )}

    </div>
  );
};
