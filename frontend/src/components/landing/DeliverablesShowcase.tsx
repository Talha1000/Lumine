'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  Download,
  ArrowRight,
  CheckCircle2,
  Sliders,
  ExternalLink
} from 'lucide-react';

export const DeliverablesShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'docs' | 'decks' | 'sheets' | 'diagrams' | 'data'>('sheets');

  return (
    <section id="deliverables" className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12 text-left">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            Deliverable Integrity
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary-light dark:text-ink-primary-dark leading-tight">
            Work you can actually deliver to boardrooms, partners, and clients.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
            Lumine does not generate superficial conversational summaries. It produces real office files, natural formulas, and interactive models that you can edit, download, and present with confidence.
          </p>
        </div>

        {/* Deliverable Type Selectors */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-hairline-light dark:border-hairline-dark pb-4">
          {[
            { id: 'sheets', label: 'Financial Models (.xlsx)', icon: Table },
            { id: 'decks', label: 'Widescreen Decks (.pptx)', icon: Presentation },
            { id: 'docs', label: 'Executive Briefs (.docx)', icon: FileText },
            { id: 'diagrams', label: 'System Architecture (.svg)', icon: GitBranch },
            { id: 'data', label: 'Spreadsheet Analytics', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-sm'
                    : 'bg-neutral-100 dark:bg-neutral-800/60 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-ink-secondary-light dark:text-ink-secondary-dark'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Deliverable Stage */}
        <div className="rounded-3xl bg-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong p-6 sm:p-8 shadow-spatial text-left">
          
          {/* TAB 1: FINANCIAL MODELS */}
          {activeTab === 'sheets' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40">
                      Cell-Free Natural Language Model
                    </span>
                    <span className="text-xs text-ink-muted-light dark:text-ink-muted-dark font-mono">
                      Series A Expansion Pro-Forma
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    Multi-Dimensional Financial Model & Revenue Projections
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/workspace?tab=sheets"
                    className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
                  >
                    <span>Open in Modeler</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Natural Formulas Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-1">
                  <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark uppercase">
                    Variable: New Bookings
                  </span>
                  <div className="text-xs font-mono font-medium text-ink-primary-light dark:text-ink-primary-dark">
                    <span className="text-brand-clay font-bold">New_Bookings</span> = Quota_Reps × Average_Quota
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-1">
                  <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark uppercase">
                    Variable: Net Revenue
                  </span>
                  <div className="text-xs font-mono font-medium text-ink-primary-light dark:text-ink-primary-dark">
                    <span className="text-brand-clay font-bold">Net_ARR</span> = Baseline_ARR + New_Bookings - Churn
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-1">
                  <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark uppercase">
                    Variable: Runway End
                  </span>
                  <div className="text-xs font-mono font-medium text-ink-primary-light dark:text-ink-primary-dark">
                    <span className="text-brand-clay font-bold">Runway_Months</span> = Cash_Balance / Monthly_Net_Burn
                  </div>
                </div>
              </div>

              {/* High-Fidelity Data Grid */}
              <div className="overflow-x-auto rounded-2xl border border-hairline-light dark:border-hairline-dark">
                <table className="w-full text-xs text-left">
                  <thead className="bg-canvas-light dark:bg-canvas-dark border-b border-hairline-light dark:border-hairline-dark text-ink-muted-light dark:text-ink-muted-dark font-mono text-[11px]">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Metric Dimension</th>
                      <th className="py-2.5 px-4 font-medium text-right">Q1 2026</th>
                      <th className="py-2.5 px-4 font-medium text-right">Q2 2026</th>
                      <th className="py-2.5 px-4 font-medium text-right">Q3 2026</th>
                      <th className="py-2.5 px-4 font-medium text-right">Q4 2026 (Est.)</th>
                      <th className="py-2.5 px-4 font-medium text-right">Total FY2026</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline-light dark:divide-hairline-dark font-mono">
                    <tr className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50">
                      <td className="py-2.5 px-4 font-sans font-medium text-ink-primary-light dark:text-ink-primary-dark">Beginning ARR</td>
                      <td className="py-2.5 px-4 text-right">$4,500,000</td>
                      <td className="py-2.5 px-4 text-right">$5,250,000</td>
                      <td className="py-2.5 px-4 text-right">$6,400,000</td>
                      <td className="py-2.5 px-4 text-right">$7,800,000</td>
                      <td className="py-2.5 px-4 text-right font-semibold">$4,500,000</td>
                    </tr>
                    <tr className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50">
                      <td className="py-2.5 px-4 font-sans font-medium text-ink-primary-light dark:text-ink-primary-dark">New Bookings Added</td>
                      <td className="py-2.5 px-4 text-right text-emerald-600 dark:text-emerald-400">+$950,000</td>
                      <td className="py-2.5 px-4 text-right text-emerald-600 dark:text-emerald-400">+$1,350,000</td>
                      <td className="py-2.5 px-4 text-right text-emerald-600 dark:text-emerald-400">+$1,650,000</td>
                      <td className="py-2.5 px-4 text-right text-emerald-600 dark:text-emerald-400">+$2,100,000</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">+$6,050,000</td>
                    </tr>
                    <tr className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50">
                      <td className="py-2.5 px-4 font-sans font-medium text-ink-primary-light dark:text-ink-primary-dark">Logo Churn Impact</td>
                      <td className="py-2.5 px-4 text-right text-rose-500">-$200,000</td>
                      <td className="py-2.5 px-4 text-right text-rose-500">-$200,000</td>
                      <td className="py-2.5 px-4 text-right text-rose-500">-$250,000</td>
                      <td className="py-2.5 px-4 text-right text-rose-500">-$300,000</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-rose-500">-$950,000</td>
                    </tr>
                    <tr className="bg-canvas-light/50 dark:bg-canvas-dark/50 font-semibold">
                      <td className="py-3 px-4 font-sans text-ink-primary-light dark:text-ink-primary-dark">Ending Net ARR</td>
                      <td className="py-3 px-4 text-right">$5,250,000</td>
                      <td className="py-3 px-4 text-right">$6,400,000</td>
                      <td className="py-3 px-4 text-right">$7,800,000</td>
                      <td className="py-3 px-4 text-right text-brand-clay font-bold">$9,600,000</td>
                      <td className="py-3 px-4 text-right text-brand-clay font-bold">$9,600,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: WIDESCREEN PRESENTATION DECKS */}
          {activeTab === 'decks' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/40">
                      16:9 Widescreen Pitch Deck
                    </span>
                    <span className="text-xs text-ink-muted-light dark:text-ink-muted-dark font-mono">
                      Exportable to PowerPoint (.pptx)
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    Board-Ready Investor Presentation Deck
                  </h3>
                </div>

                <Link
                  href="/workspace?tab=decks"
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <span>Open Presentation Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Simulated 16:9 Slide Stage */}
              <div className="aspect-[16/9] w-full max-w-4xl mx-auto rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light-strong dark:border-hairline-dark-strong p-6 sm:p-10 flex flex-col justify-between shadow-card">
                <div className="flex justify-between items-center text-xs font-mono text-ink-muted-light dark:text-ink-muted-dark">
                  <span>SLIDE 03 · MARKET EXPANSION</span>
                  <span>SERIES A CONFIDENTIAL</span>
                </div>

                <div className="space-y-4 my-auto">
                  <span className="text-xs font-mono uppercase tracking-widest text-brand-clay font-semibold">
                    TAM Expansion & Net Unit Economics
                  </span>
                  <h4 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-ink-primary-light dark:text-ink-primary-dark tracking-tight">
                    Scaling from \$4.5M to \$9.6M ARR with 132% Net Revenue Retention.
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                      <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark block">CAC PAYBACK</span>
                      <span className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">7.2 Months</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                      <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark block">GROSS MARGIN</span>
                      <span className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">82.4%</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                      <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark block">MAGIC NUMBER</span>
                      <span className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">1.45×</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs text-ink-muted-light dark:text-ink-muted-dark pt-3 border-t border-hairline-light dark:border-hairline-dark">
                  <span>Speaker Notes: Reiterate customer cohort expansion velocity and enterprise contract tiering.</span>
                  <span className="font-mono">Editable in Workspace</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXECUTIVE BRIEFS */}
          {activeTab === 'docs' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/40">
                      Editorial Document (.docx)
                    </span>
                    <span className="text-xs text-ink-muted-light dark:text-ink-muted-dark font-mono">
                      SEC & Macroeconomic Citations
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    Institutional Governance & Strategic Memo
                  </h3>
                </div>

                <Link
                  href="/workspace?tab=docs"
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <span>Open Document Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Document Page Preview */}
              <div className="max-w-3xl mx-auto rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark p-6 sm:p-8 space-y-4">
                <div className="border-b border-hairline-light dark:border-hairline-dark pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-brand-clay font-semibold">
                    STRATEGIC EXPANSION MEMO
                  </span>
                  <h4 className="text-xl sm:text-2xl font-semibold text-ink-primary-light dark:text-ink-primary-dark mt-1">
                    Global Commercial Scaling & Enterprise Security Architecture
                  </h4>
                </div>

                <div className="text-xs sm:text-sm text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed space-y-3">
                  <p>
                    This memorandum establishes the capital allocation framework and regulatory governance model for the upcoming fiscal cycle. Grounded in empirical benchmark indicators from peer public filings, customer acquisition efficiency remains in the top decile.
                  </p>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark space-y-1">
                    <span className="text-[10px] font-mono uppercase text-ink-muted-light dark:text-ink-muted-dark block">
                      CORE GOVERNANCE DIRECTIVE
                    </span>
                    <p className="text-xs font-medium text-ink-primary-light dark:text-ink-primary-dark">
                      All platform telemetry and client financial artifacts maintain complete multi-tenant cryptographic isolation with zero training data retention policies.
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between text-xs text-ink-muted-light dark:text-ink-muted-dark">
                  <span>Verified Citations: SEC EDGAR · FRED St. Louis Fed · Bessemer BVP</span>
                  <span>Word (.docx) Export Ready</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SYSTEM ARCHITECTURE DIAGRAMS */}
          {activeTab === 'diagrams' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200/50 dark:border-purple-800/40">
                      Vector SVG & Mermaid Engine
                    </span>
                    <span className="text-xs text-ink-muted-light dark:text-ink-muted-dark font-mono">
                      Live Code AST & Visual Graph
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    Enterprise Microservices & Tenant Security Topology
                  </h3>
                </div>

                <Link
                  href="/workspace?tab=diagrams"
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <span>Open Diagram Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Visual Topology Diagram Preview */}
              <div className="p-6 rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark flex flex-col items-center justify-center space-y-4">
                <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-hairline-light-strong dark:border-hairline-dark-strong shadow-subtle">
                    <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark block">ENTRY LAYER</span>
                    <span className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark">Next.js 14 Spatial Web</span>
                    <span className="text-[10px] text-emerald-600 block mt-1">JWT & RBAC Gate</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-brand-clay shadow-subtle ring-1 ring-brand-clay/20">
                    <span className="text-[10px] font-mono text-brand-clay font-semibold block">ORCHESTRATION</span>
                    <span className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark">FastAPI Intelligence Engine</span>
                    <span className="text-[10px] text-ink-secondary-light dark:text-ink-secondary-dark block mt-1">Pandas + Frontier LLM</span>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-hairline-light-strong dark:border-hairline-dark-strong shadow-subtle">
                    <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark block">STORAGE & VAULT</span>
                    <span className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark">Isolated PostgreSQL & S3</span>
                    <span className="text-[10px] text-blue-600 block mt-1">AES-256 Multi-Tenant</span>
                  </div>
                </div>

                <div className="text-xs font-mono text-ink-muted-light dark:text-ink-muted-dark">
                  Native Mermaid AST code exportable to raw vector .svg
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SPREADSHEET ANALYTICS */}
          {activeTab === 'data' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40">
                      Pandas Computation Engine
                    </span>
                    <span className="text-xs text-ink-muted-light dark:text-ink-muted-dark font-mono">
                      Outlier & Anomaly Detection
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    Tabular Data Analysis & Empirical Statistics
                  </h3>
                </div>

                <Link
                  href="/workspace?tab=analyzer"
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <span>Open Data Analyzer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Sample Analysis Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-2">
                  <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark uppercase">
                    DESCRIPTIVE DISTRIBUTIONS
                  </span>
                  <h5 className="text-sm font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    10,000 Ingested Transactions · 100% Completeness
                  </h5>
                  <p className="text-xs text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
                    Cumulative gross revenue: $18.6M with mean basket size of $3,720 (median: $3,200). Standard deviation: $1,420.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-2">
                  <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 uppercase font-semibold">
                    STATISTICAL OUTLIER DETECTION (Z &gt; 2.5)
                  </span>
                  <h5 className="text-sm font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                    14 Extreme Transaction Anomalies Flagged
                  </h5>
                  <p className="text-xs text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
                    Flagged 14 enterprise orders deviating &gt;2.5 standard deviations from the regional mean. Recommended for fraud and audit review.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
};
