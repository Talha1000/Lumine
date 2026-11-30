'use client';

import React, { useState, useRef } from 'react';
import { api } from '../../lib/api';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { FileSpreadsheet, Sparkles, AlertTriangle, CheckCircle2, TrendingUp, BarChart2, Upload } from 'lucide-react';

interface AnalysisData {
  dataset_name: string;
  row_count: number;
  column_count: number;
  columns: string[];
  summary_insights: string[];
  detected_anomalies: string[];
  recommended_actions: string[];
  chart_suggestions: Array<{ type: string; title: string; data: Record<string, any> }>;
  is_demo_output: boolean;
}

export const SpreadsheetAnalyzer: React.FC = () => {
  const [csvText, setCsvText] = useState(
`Transaction_ID,Date,Region,Product_Line,Units_Sold,Unit_Price,Total_Revenue,Customer_Tier
TX-1001,2026-01-14,North America,Enterprise SaaS,14,3500,49000,Enterprise
TX-1002,2026-01-15,Europe,Enterprise Add-on,8,1250,10000,Mid-Market
TX-1003,2026-01-16,Asia Pacific,Starter Core,25,299,7475,Starter
TX-1004,2026-01-17,Latin America,Enterprise SaaS,4,3500,14000,Enterprise
TX-1005,2026-01-18,North America,Consulting Package,1,15000,15000,Enterprise`
  );
  const [question, setQuestion] = useState('Extract summary metrics, regional growth rates, outliers, and margin expansion recommendations.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setCsvText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    try {
      const data = await api.post<AnalysisData>('/api/v1/ai/analyze/spreadsheet', {
        csv_raw_text: csvText,
        question,
        target_language: 'en',
      });
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Ingestion Surface */}
      <Card className="p-5">
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              CSV Spreadsheet Data (Paste raw tabular CSV or upload file)
            </label>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Upload className="w-3 h-3" />
                <span>Upload CSV File</span>
              </button>
            </div>
          </div>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={5}
            className="w-full font-mono text-xs px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Transaction_ID, Date, Product, Revenue..."
          />
        </div>

        <div className="mb-4">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
            Analytical Focus or Executive Prompt
          </label>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full text-sm px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Computes statistical distribution, flags anomaly vectors, and suggests charts</span>
          </div>
          <Button
            onClick={handleAnalyze}
            isLoading={isLoading}
            icon={<FileSpreadsheet className="w-4 h-4" />}
          >
            {isLoading ? "Analyzing Data Vectors..." : "Execute Data Analysis"}
          </Button>
        </div>
      </Card>

      {/* Rendered Insights Surface */}
      {result && (
        <Card className="p-6 md:p-8 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="success">INGESTION COMPLETE</Badge>
                {result.is_demo_output && <Badge variant="warning">SYNTHETIC BENCHMARK</Badge>}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {result.dataset_name}
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>{result.row_count.toLocaleString()} Records</span>
              <span>•</span>
              <span>{result.column_count} Dimensions</span>
            </div>
          </div>

          {/* Key Insights Grid */}
          <div className="my-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              Executive Findings & Correlations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.summary_insights.map((insight, idx) => (
                <div key={idx} className="p-3.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-lg text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {insight}
                </div>
              ))}
            </div>
          </div>

          {/* Anomalies Detected */}
          {result.detected_anomalies.length > 0 && (
            <div className="my-6 p-4 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-lg">
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wide flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4" />
                Detected Statistical Outliers & Anomalies
              </h4>
              <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-300">
                {result.detected_anomalies.map((anom, aIdx) => (
                  <li key={aIdx}>• {anom}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Visual Chart Metrics */}
          {result.chart_suggestions && result.chart_suggestions.length > 0 && (
            <div className="my-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-purple-500" />
                Empirical Distributions & Visual Comps
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.chart_suggestions.map((chart, cIdx) => {
                  const dataEntries = Object.entries(chart.data || {});
                  const maxVal = Math.max(...dataEntries.map(([_, v]) => Number(v) || 1));
                  return (
                    <div key={cIdx} className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{chart.title}</span>
                        <span className="text-[10px] font-mono uppercase text-neutral-400">{chart.type}</span>
                      </div>
                      <div className="space-y-1.5 pt-1">
                        {dataEntries.map(([k, v], iIdx) => {
                          const num = Number(v) || 0;
                          const pct = maxVal > 0 ? (num / maxVal) * 100 : 0;
                          return (
                            <div key={iIdx} className="space-y-0.5">
                              <div className="flex justify-between text-[11px] font-mono">
                                <span className="text-neutral-600 dark:text-neutral-400 truncate max-w-[60%]">{k}</span>
                                <span className="font-semibold text-neutral-900 dark:text-white">{num.toLocaleString()}</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-blue-500 dark:bg-blue-400"
                                  style={{ width: `${Math.min(100, Math.max(4, pct))}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tactical Recommendations */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Actionable Tactical Directives
            </h3>
            <div className="space-y-2">
              {result.recommended_actions.map((act, actIdx) => (
                <div key={actIdx} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
                  <span className="font-mono text-blue-600 font-bold shrink-0">{actIdx + 1}.</span>
                  <span>{act}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
