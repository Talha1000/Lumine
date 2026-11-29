'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { GitBranch, Download, Copy, Check, Sparkles, Code2 } from 'lucide-react';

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

  const handleDownloadSvg = () => {
    if (!result) return;
    // Create downloadable SVG wrapper or text file of Mermaid
    const blob = new Blob([result.mermaid_code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.title.replace(/\s+/g, '_')}.mmd`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Controls */}
      <Card className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            label="Diagram Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lead Qualification Lifecycle"
          />
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Diagram Typology
            </label>
            <select
              value={diagramType}
              onChange={(e) => setDiagramType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="architecture">System & Infrastructure Architecture</option>
              <option value="flowchart">Operational Business Process Flowchart</option>
              <option value="orgchart">Corporate Governance & Organizational Tree</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Workflow Requirements
            </label>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Include decision branch, error recovery, client/server split..."
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Generates clean, standardized vector Mermaid.js AST diagrams</span>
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

      {/* Rendered Diagram View */}
      {result && (
        <Card className="p-6 md:p-8 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2.5">
                <Badge variant="info">VECTOR MERMAID GRAPH</Badge>
                {result.is_demo_output && <Badge variant="warning">DEMO SPECIFICATION</Badge>}
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 mt-1">
                {result.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyCode}
                icon={copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              >
                {copied ? "Copied Source" : "Copy Source"}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownloadSvg}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Export Diagram (.MMD)
              </Button>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 my-4">
            {result.explanation}
          </p>

          {/* Visual Diagram Representation Canvas */}
          <div className="my-4 bg-slate-950 text-slate-200 p-6 rounded-xl border border-slate-800 font-mono text-xs overflow-x-auto shadow-inner leading-relaxed">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-slate-400">
              <span className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-400" />
                Mermaid Specification AST
              </span>
              <span className="uppercase text-[10px] tracking-wider bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {result.diagram_type}
              </span>
            </div>
            <pre className="text-blue-300 whitespace-pre font-mono">
              {result.mermaid_code}
            </pre>
          </div>
        </Card>
      )}
    </div>
  );
};
