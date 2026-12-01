'use client';

import React, { useState } from 'react';
import { api } from '../../lib/api';
import {
  FileText,
  Download,
  CheckCircle,
  AlertCircle,
  Edit3,
  Check,
  ArrowRight,
  Loader2
} from 'lucide-react';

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
  const [title, setTitle] = useState('Enterprise Strategic Growth Plan');
  const [docType, setDocType] = useState('business_proposal');
  const [prompt, setPrompt] = useState('Expansion of B2B SaaS platform into global enterprise markets with unit economics focus.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DocumentData | null>(null);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.post<DocumentData>('/api/v1/ai/generate/document', {
        project_id: projectId,
        title,
        document_type: docType,
        prompt,
        target_language: 'en',
      });
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to generate document.');
    } finally {
      setIsLoading(false);
    }
  };

  const triggerDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportDocx = async () => {
    if (!result) return;
    setIsExportingDocx(true);
    setErrorMsg(null);
    try {
      const data = await api.post<any>('/api/v1/export/docx', {
        project_id: projectId,
        title: result.title,
        sections: result.sections,
        disclaimer: result.assumptions_and_disclaimers,
      });
      triggerDownload(data.download_url, data.file_name);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to export Word (.docx) file.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportPdf = async () => {
    if (!result) return;
    setIsExportingPdf(true);
    setErrorMsg(null);
    try {
      const data = await api.post<any>('/api/v1/export/pdf', {
        project_id: projectId,
        title: result.title,
        sections: result.sections,
        disclaimer: result.assumptions_and_disclaimers,
      });
      triggerDownload(data.download_url, data.file_name);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to export PDF file.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      
      {/* Parameter Box - Clean, purposeful */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-5">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
            <span className="font-medium text-sm text-neutral-900 dark:text-neutral-100">
              Document Blueprint
            </span>
          </div>
          <span className="text-xs text-neutral-500">
            Word (.docx) & PDF Ready
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Document Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
              placeholder="e.g. Strategic Plan 2026"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Document Format
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
            >
              <option value="business_proposal">Business Proposal</option>
              <option value="strategic_plan">Strategic Plan</option>
              <option value="executive_summary">Executive Summary</option>
              <option value="sop">Standard Operating Procedure (SOP)</option>
              <option value="contract_draft">Agreement / Contract Draft</option>
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
            Key Objectives & Context
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20 resize-none leading-relaxed"
            placeholder="Describe the scope, deliverables, targets, and audience..."
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-xs text-neutral-500">
            Generates fully structured editable sections
          </span>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Crafting Document...</span>
              </>
            ) : (
              <>
                <span>Generate Document</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Rendered Live Document Canvas */}
      {result && (
        <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm transition-all space-y-8">
          
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-100 dark:border-neutral-800">
            <div className="space-y-1">
              <span className="text-xs text-neutral-400 font-medium uppercase tracking-wide">
                {result.document_type.replace('_', ' ')}
              </span>
              {isEditing ? (
                <input
                  value={result.title}
                  onChange={(e) => setResult({ ...result, title: e.target.value })}
                  className="text-2xl font-medium tracking-tight text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 rounded-lg px-2.5 py-1 w-full"
                />
              ) : (
                <h2 className="text-2xl font-medium tracking-tight text-neutral-900 dark:text-white">
                  {result.title}
                </h2>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5"
              >
                {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                <span>{isEditing ? "Done" : "Edit In-line"}</span>
              </button>

              <button
                onClick={handleExportDocx}
                disabled={isExportingDocx}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExportingDocx ? "Exporting..." : "Download Word"}</span>
              </button>

              <button
                onClick={handleExportPdf}
                disabled={isExportingPdf}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExportingPdf ? "Exporting..." : "Download PDF"}</span>
              </button>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="space-y-2 bg-neutral-50 dark:bg-neutral-800/40 p-5 rounded-xl border border-neutral-100 dark:border-neutral-800">
            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
              Executive Summary
            </span>
            {isEditing ? (
              <textarea
                value={result.executive_summary}
                onChange={(e) => setResult({ ...result, executive_summary: e.target.value })}
                rows={3}
                className="w-full p-2 text-sm text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 resize-none leading-relaxed"
              />
            ) : (
              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed font-normal">
                {result.executive_summary}
              </p>
            )}
          </div>

          {/* Structured Sections */}
          <div className="space-y-8 divide-y divide-neutral-100 dark:divide-neutral-800">
            {result.sections.map((section, idx) => (
              <div key={idx} className={idx > 0 ? "pt-8 space-y-3" : "space-y-3"}>
                {isEditing ? (
                  <input
                    value={section.heading}
                    onChange={(e) => {
                      const updated = [...result.sections];
                      updated[idx].heading = e.target.value;
                      setResult({ ...result, sections: updated });
                    }}
                    className="text-lg font-medium text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 rounded px-2 py-1 w-full"
                  />
                ) : (
                  <h3 className="text-lg font-medium text-neutral-900 dark:text-white">
                    {section.heading}
                  </h3>
                )}

                {isEditing ? (
                  <textarea
                    value={section.content}
                    onChange={(e) => {
                      const updated = [...result.sections];
                      updated[idx].content = e.target.value;
                      setResult({ ...result, sections: updated });
                    }}
                    rows={4}
                    className="w-full p-2 text-sm text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 resize-none leading-relaxed"
                  />
                ) : (
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal">
                    {section.content}
                  </p>
                )}

                {/* Key Points */}
                {section.key_points && section.key_points.length > 0 && (
                  <div className="pt-2">
                    <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                      {section.key_points.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600 mt-1.5 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Legal / Professional Notice */}
          {result.assumptions_and_disclaimers && (
            <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-400 leading-relaxed">
              <span className="font-medium text-neutral-500">Notice:</span> {result.assumptions_and_disclaimers}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
