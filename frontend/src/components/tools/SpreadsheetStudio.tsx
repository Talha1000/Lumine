'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { Table, Download, Sparkles, TrendingUp, DollarSign, Calculator } from 'lucide-react';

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
  const { t, locale } = useI18n();

  const [title, setTitle] = useState('3-Year Pro Forma Financial Projection');
  const [scenarioType, setScenarioType] = useState('financial_projection');
  const [prompt, setPrompt] = useState('SaaS recurring revenue model scaling to $10M ARR with 85% gross margins and headcount plan.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SpreadsheetData | null>(null);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [isExportingXlsx, setIsExportingXlsx] = useState(false);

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
          target_language: locale,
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
        }),
      });
      if (res.ok) {
        const data = await res.json();
        window.open(data.download_url, '_blank');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingXlsx(false);
    }
  };

  const activeSheet = result ? result.sheets[activeSheetIndex] : null;

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            label="Model Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 5-Year Cash Flow Projection"
          />
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Financial Scenario Archetype
            </label>
            <select
              value={scenarioType}
              onChange={(e) => setScenarioType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="financial_projection">3-Year Pro Forma P&L & Balance Sheet</option>
              <option value="budget_plan">Departmental OpEx & Headcount Budget</option>
              <option value="kpi_tracker">SaaS Metrics, Churn & Unit Economics</option>
              <option value="sales_forecast">Sales Pipeline & Quota Ramp Model</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Assumptions & Drivers
            </label>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. 85% gross margin, $1200 CAC, 1.4% monthly churn..."
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Generates multi-worksheet tabular calculations in authentic openpyxl (.xlsx) format</span>
          </div>
          <Button
            onClick={handleGenerate}
            isLoading={isLoading}
            icon={<Calculator className="w-4 h-4" />}
          >
            {isLoading ? "Synthesizing Model..." : "Build Financial Model"}
          </Button>
        </div>
      </Card>

      {/* Rendered Spreadsheet View */}
      {result && activeSheet && (
        <Card className="p-6 md:p-8 animate-in fade-in duration-200">
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2.5">
                <Badge variant="success">OPENPYXL .XLSX ENGINE</Badge>
                {result.is_demo_output && <Badge variant="warning">DEMO SPECIFICATION</Badge>}
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 mt-1">
                {result.title}
              </h2>
            </div>

            <Button
              variant="primary"
              onClick={handleExportXlsx}
              isLoading={isExportingXlsx}
              icon={<Download className="w-4 h-4" />}
            >
              Export Workbook (.XLSX)
            </Button>
          </div>

          {/* Narrative Summary & KPI Cards */}
          <div className="my-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(activeSheet.summary_metrics).map(([key, val], idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 block truncate">
                  {key}
                </span>
                <span className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 block">
                  {String(val)}
                </span>
              </div>
            ))}
          </div>

          {/* Worksheet Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 mb-4">
            {result.sheets.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSheetIndex(idx)}
                className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
                  activeSheetIndex === idx
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {s.sheet_name}
              </button>
            ))}
          </div>

          {/* Tabular Grid Table */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-mono">
                  {activeSheet.headers.map((h, hIdx) => (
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
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-slate-800 dark:text-slate-200">
                {activeSheet.rows.map((row, rIdx) => {
                  const isHighlight = String(row[0]).toLowerCase().includes('profit') || String(row[0]).toLowerCase().includes('ebitda');
                  return (
                    <tr
                      key={rIdx}
                      className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                        isHighlight ? 'bg-blue-50/40 dark:bg-blue-950/20 font-bold text-blue-950 dark:text-blue-200' : ''
                      }`}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-2.5 ${
                            cIdx === 0 ? 'text-start font-sans font-medium' : 'text-end'
                          }`}
                        >
                          {typeof cell === 'number' && cell > 1000
                            ? `$${cell.toLocaleString()}`
                            : String(cell)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Model Assumptions Note */}
          <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Documented Model Assumptions:
            </span>
            <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400">
              {result.assumptions.map((asm, aIdx) => (
                <li key={aIdx}>{asm}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}
    </div>
  );
};
