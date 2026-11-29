'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { FileSpreadsheet, Sparkles, AlertTriangle, CheckCircle2, TrendingUp, BarChart2 } from 'lucide-react';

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
  const { t, locale } = useI18n();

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

  const handleAnalyze = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/ai/analyze/spreadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csv_raw_text: csvText,
          question,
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

  return (
    <div className="space-y-6">
      {/* Ingestion Surface */}
      <Card className="p-5">
        <div className="mb-4">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
            CSV Spreadsheet Data (Paste raw tabular CSV or drag file)
          </label>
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
