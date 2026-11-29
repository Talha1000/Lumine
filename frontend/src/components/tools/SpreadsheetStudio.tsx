'use client';

import React, { useState } from 'react';
import {
  Table,
  Download,
  Edit3,
  Check,
  ArrowRight,
  Loader2
} from 'lucide-react';

interface SpreadsheetSheet {
  sheet_name: string;
  headers: string[];
  rows: (string | number)[][];
  summary_metrics: Record<string, any>;
}

interface SpreadsheetData {
  title: string;
  scenario_type: string;
  sheets: SpreadsheetSheet[];
  analysis_narrative: string;
  assumptions: string[];
  is_demo_output: boolean;
}

export const SpreadsheetStudio: React.FC<{ projectId?: string }> = ({ projectId }) => {
  const [title, setTitle] = useState('3-Year Pro Forma Financial Projection');
  const [scenarioType, setScenarioType] = useState('financial_projection');
  const [prompt, setPrompt] = useState('SaaS recurring revenue model scaling to $10M ARR with 85% gross margins and headcount plan.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SpreadsheetData | null>(null);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [isExportingXlsx, setIsExportingXlsx] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate/spreadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title,
          scenario_type: scenarioType,
          prompt,
          target_language: 'en',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setActiveSheetIndex(0);
      }
    } catch (err) {
      console.error(err);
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

  const handleExportXlsx = async () => {
    if (!result) return;
    setIsExportingXlsx(true);
    try {
      const res = await fetch('/api/v1/export/xlsx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          title: result.title,
          sheets: result.sheets,
          narrative: result.analysis_narrative,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        triggerDownload(data.download_url, data.file_name);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingXlsx(false);
    }
  };

  const activeSheet = result?.sheets[activeSheetIndex];

  const updateCell = (rowIdx: number, colIdx: number, val: string) => {
    if (!result || !activeSheet) return;
    const updatedSheets = [...result.sheets];
    const updatedRows = [...activeSheet.rows];
    updatedRows[rowIdx] = [...updatedRows[rowIdx]];
    const num = Number(val);
    updatedRows[rowIdx][colIdx] = isNaN(num) || val.trim() === '' ? val : num;
    updatedSheets[activeSheetIndex].rows = updatedRows;
    setResult({ ...result, sheets: updatedSheets });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      
      {/* Parameter Box */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-5">
          <div className="flex items-center gap-2">
            <Table className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
            <span className="font-medium text-sm text-neutral-900 dark:text-neutral-100">
              Financial Model Blueprint
            </span>
          </div>
          <span className="text-xs text-neutral-500">
            Excel (.xlsx) Multi-Sheet Workbook
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Model Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
              placeholder="e.g. 3-Year Pro Forma Financial Projection"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Model Structure
            </label>
            <select
              value={scenarioType}
              onChange={(e) => setScenarioType(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
            >
              <option value="financial_projection">3-Year Pro-Forma Income Statement</option>
              <option value="unit_economics">Unit Economics & Customer Acquisition (CAC/LTV)</option>
              <option value="cash_flow">Cash Flow Forecast & Runway Calculation</option>
              <option value="headcount_budget">Headcount & Operating Expense Budget</option>
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
            Key Assumptions & Drivers
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20 resize-none leading-relaxed"
            placeholder="e.g. 85% gross margin, $1200 CAC, 1.4% monthly churn..."
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-xs text-neutral-500">
            Generates multi-sheet calculations and summary KPIs
          </span>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Computing Model...</span>
              </>
            ) : (
              <>
                <span>Build Financial Model</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Rendered Live Spreadsheet */}
      {result && activeSheet && (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm transition-all space-y-6">
          
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div>
              <span className="text-xs text-neutral-400 font-medium">FINANCIAL MODEL</span>
              <h2 className="text-xl font-medium tracking-tight text-neutral-900 dark:text-white mt-0.5">
                {result.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5"
              >
                {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                <span>{isEditing ? "Done" : "Edit Cells"}</span>
              </button>

              <button
                onClick={handleExportXlsx}
                disabled={isExportingXlsx}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExportingXlsx ? "Exporting..." : "Download Excel"}</span>
              </button>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(activeSheet.summary_metrics).map(([key, val], idx) => (
              <div key={idx} className="p-3.5 bg-neutral-50 dark:bg-neutral-800/50 rounded-xl border border-neutral-100 dark:border-neutral-800 text-start">
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 block truncate">
                  {key}
                </span>
                <span className="text-base font-medium text-neutral-900 dark:text-white mt-0.5 block">
                  {String(val)}
                </span>
              </div>
            ))}
          </div>

          {/* Worksheet Tabs */}
          <div className="flex items-center gap-1.5 border-b border-neutral-100 dark:border-neutral-800 pb-2">
            {result.sheets.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSheetIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeSheetIndex === idx
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {s.sheet_name}
              </button>
            ))}
          </div>

          {/* Tabular Table with in-line cell edit */}
          <div className="overflow-x-auto border border-neutral-200/80 dark:border-neutral-800/80 rounded-xl">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300">
                  {activeSheet.headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className={`px-4 py-3 font-medium ${
                        hIdx === 0 ? 'text-start' : 'text-end'
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 font-sans">
                {activeSheet.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-2.5 ${
                          cIdx === 0
                            ? 'font-medium text-neutral-900 dark:text-neutral-100 text-start'
                            : 'text-neutral-600 dark:text-neutral-300 text-end'
                        }`}
                      >
                        {isEditing ? (
                          <input
                            value={cell}
                            onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                            className={`w-full bg-neutral-100 dark:bg-neutral-800 rounded px-2 py-0.5 text-xs text-inherit ${
                              cIdx === 0 ? 'text-start' : 'text-end'
                            }`}
                          />
                        ) : typeof cell === 'number' && cIdx > 0 ? (
                          `$${cell.toLocaleString()}`
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Narrative Summary */}
          {result.analysis_narrative && (
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">Analysis: </span>
              {result.analysis_narrative}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
