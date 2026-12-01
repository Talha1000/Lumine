'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Table, Presentation, FileText, GitBranch, BarChart3 } from 'lucide-react';

export const DeliverablesShowcase: React.FC = () => {
  return (
    <section id="deliverables" className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Editorial Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14 text-left">
          <div className="lg:col-span-7">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
              04 · Business Deliverables
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.06]">
              Real native files.{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                Each in its authentic form.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Instead of trapping outputs inside static text boxes, Lumine synthesizes editable OpenXML spreadsheets, 16:9 PowerPoint slides, editorial Word reports, vector diagrams, and statistical data profiles.
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Showcase Grid (Row 1: 7 + 5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 text-left">
          {/* Deliverable 1: Financial Models (.xlsx) - Wide Ledger Surface */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 rounded-[24px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-6 sm:p-7 flex flex-col justify-between group"
          >
            <div>
              <div className="rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong overflow-hidden shadow-card mb-6">
                <div className="px-3.5 py-2 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between text-[10px] font-mono text-ink-muted">
                  <span>Pro_Forma_Income_Statement.xlsx</span>
                  <span className="text-brand-clay">Net_EBITDA = Revenue - COGS - OpEx</span>
                </div>
                <table className="w-full text-[11px] font-mono">
                  <thead className="bg-canvas-light/60 dark:bg-canvas-dark/60 text-ink-muted border-b border-hairline-light dark:border-hairline-dark">
                    <tr>
                      <th className="py-2 px-3.5 text-left font-medium">Account</th>
                      <th className="py-2 px-3.5 text-right font-medium">FY2026</th>
                      <th className="py-2 px-3.5 text-right font-medium">FY2027</th>
                      <th className="py-2 px-3.5 text-right font-medium">FY2028</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline-light dark:divide-hairline-dark">
                    <tr>
                      <td className="py-2 px-3.5 font-sans font-medium text-ink-primary dark:text-ink-dark">Subscription Revenue</td>
                      <td className="py-2 px-3.5 text-right">$9,600,000</td>
                      <td className="py-2 px-3.5 text-right">$15,120,000</td>
                      <td className="py-2 px-3.5 text-right">$22,850,000</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3.5 font-sans font-medium text-ink-primary dark:text-ink-dark">Gross Profit (83%)</td>
                      <td className="py-2 px-3.5 text-right text-brand-forest">$7,968,000</td>
                      <td className="py-2 px-3.5 text-right text-brand-forest">$12,550,000</td>
                      <td className="py-2 px-3.5 text-right text-brand-forest">$18,965,000</td>
                    </tr>
                    <tr className="bg-canvas-light/40 dark:bg-canvas-dark/40 font-semibold">
                      <td className="py-2.5 px-3.5 font-sans text-ink-primary dark:text-ink-dark">Adjusted EBITDA</td>
                      <td className="py-2.5 px-3.5 text-right text-brand-clay">$1,840,000</td>
                      <td className="py-2.5 px-3.5 text-right text-brand-clay">$3,620,000</td>
                      <td className="py-2.5 px-3.5 text-right text-brand-clay">$6,410,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mb-1">
                  <Table className="w-3.5 h-3.5 text-brand-forest" />
                  <span>Financial Models & Spreadsheets (.xlsx)</span>
                </div>
                <h3 className="text-lg font-display font-medium text-ink-primary dark:text-ink-dark">
                  Multi-sheet workbooks with scenario levers
                </h3>
              </div>
              <Link
                href="/workspace?tab=sheets"
                className="p-2 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong hover:bg-surface-white dark:hover:bg-surface-dark transition-colors shrink-0"
                aria-label="Open Financial Modeler"
              >
                <ArrowUpRight className="w-4 h-4 text-ink-primary dark:text-ink-dark" />
              </Link>
            </div>
          </motion.div>

          {/* Deliverable 2: Presentations (.pptx) - Overlapping 16:9 Slide Stack */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5 rounded-[24px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-6 sm:p-7 flex flex-col justify-between"
          >
            <div className="relative mb-6 pt-3">
              {/* Back Slide */}
              <div className="mx-4 h-10 rounded-t-xl bg-ink-primary/80 dark:bg-neutral-800 border border-white/10" />
              {/* Front 16:9 Slide */}
              <div className="relative -mt-6 rounded-xl bg-ink-primary text-white dark:bg-[#08090B] border border-white/15 p-5 shadow-floating space-y-3">
                <div className="flex justify-between text-[9px] font-mono text-white/50">
                  <span>SLIDE 04 · UNIT ECONOMICS</span>
                  <span>16:9 VECTOR</span>
                </div>
                <h4 className="font-display text-base sm:text-lg font-medium leading-snug">
                  LTV:CAC ratio scales to 5.1× with 7.4 month payback.
                </h4>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] font-mono">
                  <div className="p-2 rounded bg-white/5 border border-white/10">
                    <span className="text-white/50 block">NRR COHORT</span>
                    <span className="text-emerald-400 font-semibold">132%</span>
                  </div>
                  <div className="p-2 rounded bg-white/5 border border-white/10">
                    <span className="text-white/50 block">GROSS MARGIN</span>
                    <span className="text-white font-semibold">83.0%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mb-1">
                  <Presentation className="w-3.5 h-3.5 text-brand-ochre" />
                  <span>Presentations (.pptx)</span>
                </div>
                <h3 className="text-lg font-display font-medium text-ink-primary dark:text-ink-dark">
                  Board & investor slide decks with speaker notes
                </h3>
              </div>
              <Link
                href="/workspace?tab=decks"
                className="p-2 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong hover:bg-surface-white dark:hover:bg-surface-dark transition-colors shrink-0"
                aria-label="Open Presentation Studio"
              >
                <ArrowUpRight className="w-4 h-4 text-ink-primary dark:text-ink-dark" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Lower Asymmetric Trio (4 + 4 + 4 with different internal object geometries) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {/* Deliverable 3: Executive Documents & Research (.docx) - Folio Page */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            className="rounded-[24px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-6 flex flex-col justify-between"
          >
            <div className="rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark p-4 shadow-subtle mb-5 space-y-2.5">
              <div className="flex justify-between text-[9px] font-mono text-ink-muted border-b border-hairline-light dark:border-hairline-dark pb-2">
                <span>MEMORANDUM</span>
                <span>.DOCX / .PDF</span>
              </div>
              <p className="font-serif text-lg leading-tight text-ink-primary dark:text-ink-dark">
                Strategic Entry Assessment: DACH Enterprise
              </p>
              <div className="space-y-1.5 text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
                <p className="line-clamp-2">
                  Empirical benchmark filings indicate median enterprise contract cycles compress by 22% with regional compliance parity.
                </p>
                <span className="inline-block text-[9px] font-mono text-brand-azure">
                  [1] SEC Form 10-K · [2] FRED EU-GDP
                </span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mb-1">
                  <FileText className="w-3.5 h-3.5 text-brand-azure" />
                  <span>Documents & Briefs (.docx)</span>
                </div>
                <h3 className="text-base font-display font-medium text-ink-primary dark:text-ink-dark">
                  Proposals, memos & research reports
                </h3>
              </div>
              <Link
                href="/workspace?tab=docs"
                className="p-2 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong hover:bg-surface-white dark:hover:bg-surface-dark transition-colors shrink-0"
                aria-label="Open Document Studio"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Deliverable 4: Architecture Diagrams (.svg) - Node Topology */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-[24px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-6 flex flex-col justify-between"
          >
            <div className="rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark p-4 shadow-subtle mb-5 flex flex-col items-center justify-center min-h-[146px]">
              <div className="flex items-center gap-2 text-[10px] font-mono">
                <span className="px-2.5 py-1.5 rounded border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark">
                  Edge Gateway
                </span>
                <span className="text-brand-clay">&rarr;</span>
                <span className="px-2.5 py-1.5 rounded border border-brand-clay bg-brand-clay/10 text-brand-clay font-semibold">
                  AI Router
                </span>
              </div>
              <div className="h-4 w-px bg-hairline-light-strong dark:bg-hairline-dark-strong" />
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="px-2.5 py-1 rounded border border-hairline-light dark:border-hairline-dark text-ink-secondary dark:text-ink-secondary-dark">
                  Postgres Vault
                </span>
                <span className="px-2.5 py-1 rounded border border-hairline-light dark:border-hairline-dark text-ink-secondary dark:text-ink-secondary-dark">
                  OpenXML Engine
                </span>
              </div>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mb-1">
                  <GitBranch className="w-3.5 h-3.5 text-brand-clay" />
                  <span>Diagrams (.svg / Mermaid)</span>
                </div>
                <h3 className="text-base font-display font-medium text-ink-primary dark:text-ink-dark">
                  System architectures & roadmaps
                </h3>
              </div>
              <Link
                href="/workspace?tab=diagrams"
                className="p-2 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong hover:bg-surface-white dark:hover:bg-surface-dark transition-colors shrink-0"
                aria-label="Open Diagram Studio"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Deliverable 5: Pandas Data Analytics - Distribution Bars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="rounded-[24px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-6 flex flex-col justify-between"
          >
            <div className="rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark p-4 shadow-subtle mb-5 space-y-3 min-h-[146px]">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-ink-muted">10,000 ROWS PROFILED</span>
                <span className="text-brand-clay font-semibold">14 ANOMALIES (Z &gt; 2.5)</span>
              </div>
              <div className="space-y-2">
                {[
                  { seg: 'Enterprise', pct: '74%', w: '74%', color: 'bg-ink-primary dark:bg-ink-dark' },
                  { seg: 'Mid-Market', pct: '52%', w: '52%', color: 'bg-brand-forest' },
                  { seg: 'Outlier Spike', pct: '19%', w: '19%', color: 'bg-brand-clay' },
                ].map((row) => (
                  <div key={row.seg} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-ink-secondary dark:text-ink-secondary-dark">
                      <span>{row.seg}</span>
                      <span>{row.pct}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-canvas-light-subtle dark:bg-canvas-dark overflow-hidden">
                      <div className={`h-full rounded-full ${row.color}`} style={{ width: row.w }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-ink-muted mb-1">
                  <BarChart3 className="w-3.5 h-3.5 text-brand-forest" />
                  <span>Dataset Analysis (CSV / Pandas)</span>
                </div>
                <h3 className="text-base font-display font-medium text-ink-primary dark:text-ink-dark">
                  Statistical profiling & outlier checks
                </h3>
              </div>
              <Link
                href="/workspace?tab=analyzer"
                className="p-2 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong hover:bg-surface-white dark:hover:bg-surface-dark transition-colors shrink-0"
                aria-label="Open Data Analyzer"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
