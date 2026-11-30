'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export const DeliverablesShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'docs' | 'decks' | 'sheets' | 'diagrams' | 'data'>('sheets');

  const tabs = [
    { id: 'sheets', label: 'Financial Models (.xlsx)', icon: Table },
    { id: 'decks', label: 'Widescreen Decks (.pptx)', icon: Presentation },
    { id: 'docs', label: 'Executive Briefs (.docx)', icon: FileText },
    { id: 'diagrams', label: 'System Architecture (.svg)', icon: GitBranch },
    { id: 'data', label: 'Spreadsheet Analytics', icon: BarChart3 },
  ];

  return (
    <section id="deliverables" className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-12 text-left"
        >
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            Deliverable Integrity
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary dark:text-ink-dark leading-tight">
            Work you can actually deliver to boardrooms, partners, and clients.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary dark:text-neutral-400 leading-relaxed">
            Lumine does not generate superficial conversational summaries. It produces real office files, natural formulas, and interactive models that you can edit, download, and present with confidence.
          </p>
        </motion.div>

        {/* Deliverable Type Selectors */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-hairline-light dark:border-hairline-dark pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors z-10 ${
                  isActive
                    ? 'text-white dark:text-neutral-900 font-semibold'
                    : 'text-ink-secondary dark:text-neutral-400 hover:text-ink-primary dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeDeliverableTabPill"
                    className="absolute inset-0 bg-neutral-900 dark:bg-white rounded-xl shadow-xs -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Deliverable Stage with AnimatePresence */}
        <div className="rounded-3xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark p-6 sm:p-8 shadow-spatial text-left overflow-hidden">
          <AnimatePresence mode="wait">
            
            {/* TAB 1: FINANCIAL MODELS */}
            {activeTab === 'sheets' && (
              <motion.div
                key="sheets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        Cell-Free Natural Language Model
                      </span>
                      <span className="text-xs text-ink-muted font-mono">
                        Series A Expansion Pro-Forma
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-ink-primary dark:text-ink-dark">
                      Multi-Dimensional Financial Model & Revenue Projections
                    </h3>
                  </div>

                  <Link
                    href="/workspace?tab=sheets"
                    className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open in Modeler</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Natural Formulas Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-1">
                    <span className="text-[10px] font-mono text-ink-muted uppercase">
                      Variable: New Bookings
                    </span>
                    <div className="text-xs font-mono font-medium text-ink-primary dark:text-ink-dark">
                      <span className="text-brand-clay font-bold">New_Bookings</span> = Quota_Reps × Average_Quota
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-1">
                    <span className="text-[10px] font-mono text-ink-muted uppercase">
                      Variable: Net Revenue
                    </span>
                    <div className="text-xs font-mono font-medium text-ink-primary dark:text-ink-dark">
                      <span className="text-brand-clay font-bold">Net_ARR</span> = Baseline_ARR + New_Bookings - Churn
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-1">
                    <span className="text-[10px] font-mono text-ink-muted uppercase">
                      Variable: Runway End
                    </span>
                    <div className="text-xs font-mono font-medium text-ink-primary dark:text-ink-dark">
                      <span className="text-brand-clay font-bold">Runway_Months</span> = Cash_Balance / Monthly_Net_Burn
                    </div>
                  </div>
                </div>

                {/* High-Fidelity Data Grid */}
                <div className="overflow-x-auto rounded-2xl border border-hairline-light dark:border-hairline-dark">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-canvas-warm/80 dark:bg-canvas-dark border-b border-hairline-light dark:border-hairline-dark text-ink-muted font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Metric Dimension</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Q1 2026</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Q2 2026</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Q3 2026</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Q4 2026 (Est.)</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Total FY2026</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline-light dark:divide-hairline-dark font-mono">
                      <tr className="hover:bg-canvas-warm/30 dark:hover:bg-neutral-900/50">
                        <td className="py-2.5 px-4 font-sans font-medium text-ink-primary dark:text-ink-dark">Beginning ARR</td>
                        <td className="py-2.5 px-4 text-right">$4,500,000</td>
                        <td className="py-2.5 px-4 text-right">$5,250,000</td>
                        <td className="py-2.5 px-4 text-right">$6,400,000</td>
                        <td className="py-2.5 px-4 text-right">$7,800,000</td>
                        <td className="py-2.5 px-4 text-right font-semibold">$4,500,000</td>
                      </tr>
                      <tr className="hover:bg-canvas-warm/30 dark:hover:bg-neutral-900/50">
                        <td className="py-2.5 px-4 font-sans font-medium text-ink-primary dark:text-ink-dark">New Bookings Added</td>
                        <td className="py-2.5 px-4 text-right text-brand-forest">+$950,000</td>
                        <td className="py-2.5 px-4 text-right text-brand-forest">+$1,350,000</td>
                        <td className="py-2.5 px-4 text-right text-brand-forest">+$1,650,000</td>
                        <td className="py-2.5 px-4 text-right text-brand-forest">+$2,100,000</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-brand-forest">+$6,050,000</td>
                      </tr>
                      <tr className="hover:bg-canvas-warm/30 dark:hover:bg-neutral-900/50">
                        <td className="py-2.5 px-4 font-sans font-medium text-ink-primary dark:text-ink-dark">Logo Churn Impact</td>
                        <td className="py-2.5 px-4 text-right text-rose-500">-$200,000</td>
                        <td className="py-2.5 px-4 text-right text-rose-500">-$200,000</td>
                        <td className="py-2.5 px-4 text-right text-rose-500">-$250,000</td>
                        <td className="py-2.5 px-4 text-right text-rose-500">-$300,000</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-rose-500">-$950,000</td>
                      </tr>
                      <tr className="bg-canvas-warm/50 dark:bg-canvas-dark/60 font-semibold">
                        <td className="py-3 px-4 font-sans text-ink-primary dark:text-ink-dark">Ending Net ARR</td>
                        <td className="py-3 px-4 text-right">$5,250,000</td>
                        <td className="py-3 px-4 text-right">$6,400,000</td>
                        <td className="py-3 px-4 text-right">$7,800,000</td>
                        <td className="py-3 px-4 text-right text-brand-clay font-bold">$9,600,000</td>
                        <td className="py-3 px-4 text-right text-brand-clay font-bold">$9,600,000</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* TAB 2: WIDESCREEN PRESENTATION DECKS */}
            {activeTab === 'decks' && (
              <motion.div
                key="decks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                        16:9 Widescreen Pitch Deck
                      </span>
                      <span className="text-xs text-ink-muted font-mono">
                        Exportable to PowerPoint (.pptx)
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-ink-primary dark:text-ink-dark">
                      Board-Ready Investor Presentation Deck
                    </h3>
                  </div>

                  <Link
                    href="/workspace?tab=decks"
                    className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open Presentation Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Simulated 16:9 Slide Stage */}
                <div className="aspect-[16/9] w-full max-w-4xl mx-auto rounded-2xl bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark p-6 sm:p-10 flex flex-col justify-between shadow-xs">
                  <div className="flex justify-between items-center text-xs font-mono text-ink-muted">
                    <span>SLIDE 03 · MARKET EXPANSION</span>
                    <span>SERIES A CONFIDENTIAL</span>
                  </div>

                  <div className="space-y-4 my-auto">
                    <span className="text-xs font-mono uppercase tracking-widest text-brand-clay font-semibold">
                      TAM Expansion & Net Unit Economics
                    </span>
                    <h4 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-ink-primary dark:text-ink-dark tracking-tight">
                      Scaling from $4.5M to $9.6M ARR with 132% Net Revenue Retention.
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                      <div className="p-3 rounded-xl bg-surface-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                        <span className="text-[10px] font-mono text-ink-muted block">CAC PAYBACK</span>
                        <span className="text-xl font-bold font-mono text-brand-forest">7.2 Months</span>
                      </div>
                      <div className="p-3 rounded-xl bg-surface-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                        <span className="text-[10px] font-mono text-ink-muted block">GROSS MARGIN</span>
                        <span className="text-xl font-bold font-mono text-brand-clay">82.4%</span>
                      </div>
                      <div className="p-3 rounded-xl bg-surface-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                        <span className="text-[10px] font-mono text-ink-muted block">MAGIC NUMBER</span>
                        <span className="text-xl font-bold font-mono text-brand-ochre">1.45×</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-ink-muted pt-3 border-t border-hairline-light dark:border-hairline-dark font-normal">
                    <span>Speaker Notes: Reiterate customer cohort expansion velocity and enterprise contract tiering.</span>
                    <span className="font-mono">Editable in Workspace</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: EXECUTIVE BRIEFS */}
            {activeTab === 'docs' && (
              <motion.div
                key="docs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                        Editorial Document (.docx)
                      </span>
                      <span className="text-xs text-ink-muted font-mono">
                        SEC & Macroeconomic Citations
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-ink-primary dark:text-ink-dark">
                      Institutional Governance & Strategic Memo
                    </h3>
                  </div>

                  <Link
                    href="/workspace?tab=docs"
                    className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open Document Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Document Page Preview */}
                <div className="max-w-3xl mx-auto rounded-2xl bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark p-6 sm:p-8 space-y-4">
                  <div className="border-b border-hairline-light dark:border-hairline-dark pb-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-brand-clay font-semibold">
                      STRATEGIC EXPANSION MEMO
                    </span>
                    <h4 className="text-xl sm:text-2xl font-semibold text-ink-primary dark:text-ink-dark mt-1">
                      Global Commercial Scaling & Enterprise Security Architecture
                    </h4>
                  </div>

                  <div className="text-xs sm:text-sm text-ink-secondary dark:text-neutral-300 leading-relaxed space-y-3 font-normal">
                    <p>
                      This memorandum establishes the capital allocation framework and regulatory governance model for the upcoming fiscal cycle. Grounded in empirical benchmark indicators from peer public filings, customer acquisition efficiency remains in the top decile.
                    </p>
                    <div className="p-3.5 rounded-xl bg-surface-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark space-y-1">
                      <span className="text-[10px] font-mono uppercase text-ink-muted block">
                        CORE GOVERNANCE DIRECTIVE
                      </span>
                      <p className="text-xs font-medium text-ink-primary dark:text-ink-dark">
                        All platform telemetry and client financial artifacts maintain complete multi-tenant cryptographic isolation with zero training data retention policies.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between text-xs text-ink-muted">
                    <span>Verified Citations: SEC EDGAR · FRED St. Louis Fed · Bessemer BVP</span>
                    <span>Word (.docx) Export Ready</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: SYSTEM ARCHITECTURE DIAGRAMS */}
            {activeTab === 'diagrams' && (
              <motion.div
                key="diagrams"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-500/20">
                        Vector SVG & Mermaid Engine
                      </span>
                      <span className="text-xs text-ink-muted font-mono">
                        Live Code AST & Visual Graph
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-ink-primary dark:text-ink-dark">
                      Enterprise Microservices & Tenant Security Topology
                    </h3>
                  </div>

                  <Link
                    href="/workspace?tab=diagrams"
                    className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open Diagram Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Visual Topology Diagram Preview */}
                <div className="p-6 rounded-2xl bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark flex flex-col items-center justify-center space-y-4">
                  <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                    <div className="p-4 rounded-xl bg-surface-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark shadow-xs">
                      <span className="text-[10px] font-mono text-ink-muted block">ENTRY LAYER</span>
                      <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark">Next.js 14 Spatial Web</span>
                      <span className="text-[10px] text-brand-forest block mt-1">JWT & RBAC Gate</span>
                    </div>
                    <div className="p-4 rounded-xl bg-surface-white dark:bg-neutral-900 border border-brand-clay shadow-xs ring-1 ring-brand-clay/20">
                      <span className="text-[10px] font-mono text-brand-clay font-semibold block">ORCHESTRATION</span>
                      <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark">FastAPI Intelligence Engine</span>
                      <span className="text-[10px] text-ink-secondary dark:text-neutral-400 block mt-1">Pandas + Frontier LLM</span>
                    </div>
                    <div className="p-4 rounded-xl bg-surface-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark shadow-xs">
                      <span className="text-[10px] font-mono text-ink-muted block">STORAGE & VAULT</span>
                      <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark">Isolated PostgreSQL & S3</span>
                      <span className="text-[10px] text-brand-azure block mt-1">AES-256 Multi-Tenant</span>
                    </div>
                  </div>

                  <div className="text-xs font-mono text-ink-muted">
                    Native Mermaid AST code exportable to raw vector .svg
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 5: SPREADSHEET ANALYTICS */}
            {activeTab === 'data' && (
              <motion.div
                key="data"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-hairline-light dark:border-hairline-dark">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        Pandas Computation Engine
                      </span>
                      <span className="text-xs text-ink-muted font-mono">
                        Outlier & Anomaly Detection
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-ink-primary dark:text-ink-dark">
                      Tabular Data Analysis & Empirical Statistics
                    </h3>
                  </div>

                  <Link
                    href="/workspace?tab=analyzer"
                    className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs font-medium transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Open Data Analyzer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Sample Analysis Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-canvas-warm/40 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-2">
                    <span className="text-[10px] font-mono text-ink-muted uppercase">
                      DESCRIPTIVE DISTRIBUTIONS
                    </span>
                    <h5 className="text-sm font-semibold text-ink-primary dark:text-ink-dark">
                      10,000 Ingested Transactions · 100% Completeness
                    </h5>
                    <p className="text-xs text-ink-secondary dark:text-neutral-400 leading-relaxed font-normal">
                      Cumulative gross revenue: $18.6M with mean basket size of $3,720 (median: $3,200). Standard deviation: $1,420.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/20 space-y-2">
                    <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 uppercase font-semibold">
                      STATISTICAL OUTLIER DETECTION (Z &gt; 2.5)
                    </span>
                    <h5 className="text-sm font-semibold text-ink-primary dark:text-ink-dark">
                      14 Extreme Transaction Anomalies Flagged
                    </h5>
                    <p className="text-xs text-ink-secondary dark:text-neutral-400 leading-relaxed font-normal">
                      Flagged 14 enterprise orders deviating &gt;2.5 standard deviations from the regional mean. Recommended for fraud and audit review.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </section>
  );
};
