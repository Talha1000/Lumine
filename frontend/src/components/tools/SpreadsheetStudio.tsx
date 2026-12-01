'use client';

import React, { useState, useMemo } from 'react';
import { api } from '../../lib/api';
import {
  Table,
  Download,
  Edit3,
  Check,
  ArrowRight,
  Loader2,
  Sliders,
  Sparkles,
  RefreshCw,
  Code2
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

  // Scenario Multipliers
  const [volumeMult, setVolumeMult] = useState<number>(1.0);
  const [marginMult, setMarginMult] = useState<number>(1.0);
  const [selectedRowName, setSelectedRowName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.post<SpreadsheetData>('/api/v1/ai/generate/spreadsheet', {
        project_id: projectId,
        title,
        scenario_type: scenarioType,
        prompt,
        target_language: 'en',
      });
      setResult(data);
      setActiveSheetIndex(0);
      setVolumeMult(1.0);
      setMarginMult(1.0);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to compute financial model.');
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
    setErrorMsg(null);
    try {
      const data = await api.post<any>('/api/v1/export/xlsx', {
        project_id: projectId,
        title: result.title,
        sheets: displaySheets,
        narrative: result.analysis_narrative,
      });
      triggerDownload(data.download_url, data.file_name);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to export Excel (.xlsx) workbook.');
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

  // Dynamically scale numerical rows based on volume and margin sensitivity sliders
  const displaySheets = useMemo(() => {
    if (!result) return [];
    return result.sheets.map((sheet) => {
      const scaledRows = sheet.rows.map((row) => {
        const rowName = String(row[0]).toLowerCase();
        const isCost = rowName.includes('cost') || rowName.includes('expense') || rowName.includes('cogs');
        const isRevenue = rowName.includes('revenue') || rowName.includes('arr') || rowName.includes('sales');

        return row.map((cell, cIdx) => {
          if (cIdx === 0 || typeof cell !== 'number') return cell;
          if (isRevenue) {
            return Math.round(cell * volumeMult * marginMult);
          }
          if (isCost) {
            return Math.round(cell * (1 + (volumeMult - 1) * 0.4));
          }
          return Math.round(cell * volumeMult);
        });
      });
      return {
        ...sheet,
        rows: scaledRows
      };
    });
  }, [result, volumeMult, marginMult]);

  const currentDisplaySheet = displaySheets[activeSheetIndex] || activeSheet;

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      
      {/* Parameter Box */}
      <div className="p-6 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-spatial">
        <div className="flex items-center justify-between pb-4 border-b border-hairline-light dark:border-hairline-dark mb-5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center">
              <Table className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-xs sm:text-sm text-ink-primary dark:text-ink-dark block">
                Financial Modeler & Scenario Engine
              </span>
              <span className="text-[11px] text-ink-muted">
                Cell-Free Natural Language Formulas · Native .xlsx Workbook
              </span>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-forest/10 text-brand-forest font-mono hidden sm:inline-block">
            Multi-Sheet Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-semibold text-ink-secondary dark:text-neutral-300 block mb-1.5">
              Model Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark rounded-xl text-ink-primary dark:text-ink-dark focus:outline-hidden focus:border-brand-clay"
              placeholder="e.g. 3-Year Pro Forma Financial Projection"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-secondary dark:text-neutral-300 block mb-1.5">
              Model Structure
            </label>
            <select
              value={scenarioType}
              onChange={(e) => setScenarioType(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark rounded-xl text-ink-primary dark:text-ink-dark focus:outline-hidden focus:border-brand-clay"
            >
              <option value="financial_projection">3-Year Pro-Forma Income Statement</option>
              <option value="unit_economics">Unit Economics & Customer Acquisition (CAC/LTV)</option>
              <option value="cash_flow">Cash Flow Forecast & Runway Calculation</option>
              <option value="headcount_budget">Headcount & Operating Expense Budget</option>
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label className="text-xs font-semibold text-ink-secondary dark:text-neutral-300 block mb-1.5">
            Key Assumptions & Drivers
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2 text-xs sm:text-sm bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark rounded-xl text-ink-primary dark:text-ink-dark focus:outline-hidden focus:border-brand-clay resize-none leading-relaxed"
            placeholder="e.g. 85% gross margin, $1200 CAC, 1.4% monthly churn..."
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-hairline-light dark:border-hairline-dark">
          <span className="text-[11px] text-ink-muted">
            Outputs genuine Excel (.xlsx) file with working math and summary KPIs.
          </span>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap shrink-0"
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

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Rendered Live Spreadsheet */}
      {result && currentDisplaySheet && (
        <div className="p-6 sm:p-8 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-spatial transition-all space-y-6">
          
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
            <div>
              <span className="text-[10px] text-brand-forest font-semibold tracking-wider uppercase font-mono">FINANCIAL MODEL</span>
              <h2 className="text-xl font-semibold tracking-tight text-ink-primary dark:text-ink-dark mt-0.5">
                {result.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1.5 rounded-lg border border-hairline-light dark:border-hairline-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 text-xs font-medium text-ink-secondary dark:text-neutral-300 transition-colors flex items-center gap-1.5"
              >
                {isEditing ? <Check className="w-3.5 h-3.5 text-brand-forest" /> : <Edit3 className="w-3.5 h-3.5" />}
                <span>{isEditing ? "Save Edits" : "Edit Cells"}</span>
              </button>

              <button
                onClick={handleExportXlsx}
                disabled={isExportingXlsx}
                className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExportingXlsx ? "Exporting..." : "Download Excel (.xlsx)"}</span>
              </button>
            </div>
          </div>

          {/* Scenario Sensitivity Controls */}
          <div className="p-4 rounded-xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/40 dark:bg-canvas-dark space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-brand-ochre" />
                Live Scenario Sensitivity Sliders
              </span>
              {(volumeMult !== 1.0 || marginMult !== 1.0) && (
                <button
                  onClick={() => { setVolumeMult(1.0); setMarginMult(1.0); }}
                  className="text-[10px] text-brand-clay hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Reset Sensitivity</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Slider 1: Volume */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-secondary">Volume / Capacity Multiplier:</span>
                  <span className="font-mono font-semibold text-brand-clay">{volumeMult.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.05}
                  value={volumeMult}
                  onChange={(e) => setVolumeMult(Number(e.target.value))}
                  className="w-full accent-brand-clay cursor-pointer"
                />
              </div>

              {/* Slider 2: Margin / Pricing */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-secondary">Pricing / ACV Expansion:</span>
                  <span className="font-mono font-semibold text-brand-forest">{marginMult.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={1.4}
                  step={0.05}
                  value={marginMult}
                  onChange={(e) => setMarginMult(Number(e.target.value))}
                  className="w-full accent-brand-forest cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Natural Language Formula Bar (When a row is clicked) */}
          <div className="p-3 rounded-xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/70 dark:bg-canvas-dark flex items-center gap-2 text-xs">
            <Code2 className="w-4 h-4 text-brand-clay shrink-0" />
            <span className="font-semibold text-ink-secondary">Formula Expression:</span>
            <span className="font-mono text-brand-clay font-medium truncate">
              {selectedRowName
                ? `${selectedRowName} = Base_Driver × Volume_Mult(${volumeMult.toFixed(2)}) × Pricing_Exp(${marginMult.toFixed(2)})`
                : 'Net_Revenue = Bookings × (1 - Churn_Rate) × Product_Tier_Mult'}
            </span>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(currentDisplaySheet.summary_metrics).map(([key, val], idx) => (
              <div key={idx} className="p-3.5 bg-canvas-warm/50 dark:bg-canvas-dark rounded-xl border border-hairline-light dark:border-hairline-dark text-start">
                <span className="text-[11px] text-ink-muted block truncate font-medium">
                  {key}
                </span>
                <span className="text-base font-bold text-ink-primary dark:text-ink-dark mt-0.5 block font-mono">
                  {typeof val === 'number' ? `$${Math.round(val * volumeMult).toLocaleString()}` : String(val)}
                </span>
              </div>
            ))}
          </div>

          {/* Worksheet Tabs */}
          <div className="flex items-center gap-1.5 border-b border-hairline-light dark:border-hairline-dark pb-2">
            {result.sheets.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSheetIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeSheetIndex === idx
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-xs'
                    : 'text-ink-muted hover:bg-canvas-warm dark:hover:bg-neutral-800'
                }`}
              >
                {s.sheet_name}
              </button>
            ))}
          </div>

          {/* Tabular Table with in-line cell edit */}
          <div className="overflow-x-auto border border-hairline-light dark:border-hairline-dark rounded-xl">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-canvas-warm/80 dark:bg-neutral-900 border-b border-hairline-light dark:border-hairline-dark text-ink-secondary dark:text-neutral-300">
                  {currentDisplaySheet.headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className={`px-4 py-3 font-semibold ${
                        hIdx === 0 ? 'text-start' : 'text-end'
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline-light dark:divide-hairline-dark font-sans">
                {currentDisplaySheet.rows.map((row, rIdx) => {
                  const isSelected = selectedRowName === String(row[0]);
                  return (
                    <tr
                      key={rIdx}
                      onClick={() => setSelectedRowName(String(row[0]))}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-brand-clay/10'
                          : 'hover:bg-canvas-warm/40 dark:hover:bg-neutral-800/30'
                      }`}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 ${
                            cIdx === 0
                              ? 'font-semibold text-ink-primary dark:text-ink-dark text-start'
                              : 'text-ink-secondary dark:text-neutral-300 text-end font-mono'
                          }`}
                        >
                          {isEditing ? (
                            <input
                              value={cell}
                              onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                              className={`w-full bg-surface-white dark:bg-neutral-800 border border-hairline-light dark:border-hairline-dark rounded px-2 py-0.5 text-xs text-inherit ${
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
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Narrative Summary */}
          {result.analysis_narrative && (
            <div className="p-4 rounded-xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-xs text-ink-secondary dark:text-neutral-400 leading-relaxed">
              <span className="font-semibold text-ink-primary dark:text-neutral-200">Analysis: </span>
              {result.analysis_narrative}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
