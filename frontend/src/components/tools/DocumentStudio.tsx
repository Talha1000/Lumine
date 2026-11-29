'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { FileText, Download, CheckCircle, Sparkles, AlertCircle, FileCode } from 'lucide-react';

interface DocumentSection {
  heading: string;
  content: string;
  key_points: string[];
}

interface DocumentData {
  title: string;
  document_type: string;
  executive_summary: string;
  sections: DocumentSection[];
  assumptions_and_disclaimers: string;
  markdown_content: string;
  is_demo_output: boolean;
}

export const DocumentStudio: React.FC<{ projectId?: string }> = ({ projectId }) => {
  const { t, locale } = useI18n();

  const [title, setTitle] = useState('Enterprise Strategic Growth Plan 2027');
  const [docType, setDocType] = useState('business_proposal');
  const [prompt, setPrompt] = useState('Expansion of B2B SaaS platform into global enterprise markets with unit economics focus.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DocumentData | null>(null);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate/document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title,
          document_type: docType,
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

  const handleExportDocx = async () => {
    if (!result) return;
    setIsExportingDocx(true);
    try {
      const res = await fetch('/api/v1/export/docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title: result.title,
          sections: result.sections,
          disclaimer: result.assumptions_and_disclaimers,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        window.open(data.download_url, '_blank');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportPdf = async () => {
    if (!result) return;
    setIsExportingPdf(true);
    try {
      const res = await fetch('/api/v1/export/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title: result.title,
          sections: result.sections,
          disclaimer: result.assumptions_and_disclaimers,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        window.open(data.download_url, '_blank');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Configuration Bar */}
      <Card className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            label="Document Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Master Services Agreement"
          />
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Document Framework
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="business_proposal">Strategic Business Proposal</option>
              <option value="strategic_plan">Corporate Strategic Plan</option>
              <option value="contract_draft">Contract / Agreement Draft</option>
              <option value="executive_brief">Executive Briefing Dossier</option>
              <option value="sop">Standard Operating Procedure (SOP)</option>
              <option value="market_analysis">Market Sizing & Opportunity Report</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Target Output Language
            </label>
            <div className="px-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-md font-mono text-slate-700 dark:text-slate-300 uppercase">
              {locale} (Active Interface Locale)
            </div>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
            Strategic Objectives & Key Context
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Specify scope, deliverables, budget constraints, target audience, and key performance indicators..."
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Structured Pydantic validation with server-side document synthesis</span>
          </div>
          <Button
            onClick={handleGenerate}
            isLoading={isLoading}
            icon={<FileText className="w-4 h-4" />}
          >
            {isLoading ? t.generating : t.generate}
          </Button>
        </div>
      </Card>

      {/* Rendered Live Document Preview */}
      {result && (
        <Card className="p-6 md:p-8 animate-in fade-in duration-200">
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2.5">
                <Badge variant="info">DOCX / PDF READY</Badge>
                {result.is_demo_output && (
                  <Badge variant="warning">DEMO SPECIFICATION</Badge>
                )}
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 mt-1">
                {result.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportDocx}
                isLoading={isExportingDocx}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Export .DOCX
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleExportPdf}
                isLoading={isExportingPdf}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Export .PDF
              </Button>
            </div>
          </div>

          {/* Legal / Planning Disclaimer Notice */}
          <div className="my-5 p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-md text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="italic leading-relaxed">{result.assumptions_and_disclaimers}</p>
          </div>

          {/* Sections */}
          <div className="space-y-6 mt-6">
            {result.sections.map((sec, idx) => (
              <div key={idx} className="border-b border-slate-100 dark:border-slate-800/60 pb-5 last:border-0">
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-400 mb-2">
                  {sec.heading}
                </h3>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 mb-3">
                  {sec.content}
                </p>
                {sec.key_points && sec.key_points.length > 0 && (
                  <div className="bg-slate-50/50 dark:bg-slate-900/50 p-3 rounded-md border border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-mono uppercase text-slate-500 tracking-wider block mb-1.5">
                      Core Benchmarks & Deliverables
                    </span>
                    <ul className="space-y-1">
                      {sec.key_points.map((pt, pIdx) => (
                        <li key={pIdx} className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
