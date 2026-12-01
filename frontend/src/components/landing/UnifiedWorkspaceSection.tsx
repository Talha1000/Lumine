'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Table, Presentation, TrendingUp, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

type ObjectKey = 'spreadsheet' | 'research' | 'chart' | 'presentation';

export const UnifiedWorkspaceSection: React.FC = () => {
  const [focusedObject, setFocusedObject] = useState<ObjectKey>('spreadsheet');

  const meta: Record<ObjectKey, { label: string; detail: string; target: string }> = {
    spreadsheet: {
      label: 'Natural-Language Ledger (.xlsx)',
      detail: 'Plain-English variable rows calculate operating projections without cryptic A1:E12 formulas.',
      target: '/workspace?tab=sheets',
    },
    research: {
      label: 'Grounded Research Brief (.docx)',
      detail: 'Editorial document blocks anchor assumptions directly to SEC EDGAR and FRED macro series.',
      target: '/workspace?tab=docs',
    },
    chart: {
      label: 'Synchronized Trajectory Visual',
      detail: 'Vector SVG charts respond in real time whenever model drivers or scenario sliders move.',
      target: '/workspace',
    },
    presentation: {
      label: 'Board-Ready Slide Deck (.pptx)',
      detail: '16:9 widescreen slides pull executive takeaways and ARR projections straight from the workspace.',
      target: '/workspace?tab=decks',
    },
  };

  return (
    <section id="workspace" className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Asymmetric Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-left">
          <div className="max-w-2xl">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
              02 · One Intelligent Workspace
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.06]">
              Different forms of thought,{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                connected on one surface.
              </span>
            </h2>
          </div>

          <div className="max-w-sm text-left md:text-right">
            <p className="text-xs sm:text-[13px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Select any object below to inspect how spreadsheets, research documents, trajectory charts, and slide compositions link inside Lumine.
            </p>
          </div>
        </div>

        {/* Large Architectural Canvas Stage */}
        <div className="rounded-[28px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-5 sm:p-8 lg:p-10 bg-spatial-grid shadow-spatial">
          {/* Interactive Focus Selector Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-hairline-light dark:border-hairline-dark">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'spreadsheet', label: 'Spreadsheet Ledger', Icon: Table },
                  { id: 'research', label: 'Research Brief', Icon: FileText },
                  { id: 'chart', label: 'Trajectory Chart', Icon: TrendingUp },
                  { id: 'presentation', label: 'Board Slide', Icon: Presentation },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = focusedObject === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFocusedObject(id)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors isolate ${
                      active
                        ? 'text-white dark:text-ink-primary'
                        : 'text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="unifiedWorkspaceFocusPill"
                        className="absolute inset-0 bg-ink-primary dark:bg-ink-dark rounded-full z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href={meta[focusedObject].target}
              className="text-xs font-medium text-brand-clay hover:underline inline-flex items-center gap-1"
            >
              <span>Open in Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 4 Distinct Authentic Object Surfaces */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* OBJECT 1: Authentic Spreadsheet Ledger (Cols 1-7) */}
            <motion.div
              onClick={() => setFocusedObject('spreadsheet')}
              animate={{
                scale: focusedObject === 'spreadsheet' ? 1.01 : 0.99,
                opacity: focusedObject === 'spreadsheet' ? 1 : 0.78,
              }}
              transition={{ duration: 0.25 }}
              className={`lg:col-span-7 cursor-pointer rounded-2xl bg-surface-white dark:bg-surface-dark border overflow-hidden text-left transition-shadow ${
                focusedObject === 'spreadsheet'
                  ? 'border-brand-clay/60 shadow-floating ring-1 ring-brand-clay/20'
                  : 'border-hairline-light-strong dark:border-hairline-dark-strong shadow-card'
              }`}
            >
              <div className="px-4 py-2.5 border-b border-hairline-light dark:border-hairline-dark bg-canvas-light/60 dark:bg-canvas-dark/60 flex items-center justify-between text-[11px]">
                <span className="font-mono font-semibold text-ink-primary dark:text-ink-dark flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5 text-brand-forest" />
                  FY26_Operating_Model.xlsx
                </span>
                <span className="font-mono text-ink-muted">fx = Net_ARR - OpEx</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-hairline-light dark:border-hairline-dark text-ink-muted bg-canvas-light/40 dark:bg-canvas-dark/40">
                      <th className="py-2 px-3 text-left font-medium w-8 border-r border-hairline-light dark:border-hairline-dark">#</th>
                      <th className="py-2 px-3 text-left font-medium">Variable</th>
                      <th className="py-2 px-3 text-right font-medium">Q1</th>
                      <th className="py-2 px-3 text-right font-medium">Q2</th>
                      <th className="py-2 px-3 text-right font-medium">Q3</th>
                      <th className="py-2 px-3 text-right font-medium text-brand-clay">Q4 Est.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline-light dark:divide-hairline-dark">
                    {[
                      ['1', 'Net_ARR', '$5.2M', '$6.4M', '$7.9M', '$9.6M'],
                      ['2', 'Gross_Margin', '81.4%', '82.1%', '83.0%', '84.2%'],
                      ['3', 'GTM_OpEx', '$1.9M', '$2.1M', '$2.4M', '$2.7M'],
                      ['4', 'Free_Cash_Flow', '+$0.4M', '+$0.8M', '+$1.3M', '+$1.9M'],
                    ].map(([idx, name, q1, q2, q3, q4]) => (
                      <tr key={idx} className="hover:bg-canvas-light-subtle/50 dark:hover:bg-surface-dark-hover">
                        <td className="py-2.5 px-3 text-ink-muted border-r border-hairline-light dark:border-hairline-dark">{idx}</td>
                        <td className="py-2.5 px-3 font-sans font-medium text-ink-primary dark:text-ink-dark">{name}</td>
                        <td className="py-2.5 px-3 text-right text-ink-secondary dark:text-ink-secondary-dark">{q1}</td>
                        <td className="py-2.5 px-3 text-right text-ink-secondary dark:text-ink-secondary-dark">{q2}</td>
                        <td className="py-2.5 px-3 text-right text-ink-secondary dark:text-ink-secondary-dark">{q3}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-ink-primary dark:text-ink-dark">{q4}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* OBJECT 2: Paper-Proportioned Research Brief (Cols 8-12) */}
            <motion.div
              onClick={() => setFocusedObject('research')}
              animate={{
                scale: focusedObject === 'research' ? 1.01 : 0.99,
                opacity: focusedObject === 'research' ? 1 : 0.78,
              }}
              transition={{ duration: 0.25 }}
              className={`lg:col-span-5 cursor-pointer rounded-2xl bg-surface-white dark:bg-surface-dark border p-5 text-left flex flex-col justify-between transition-shadow ${
                focusedObject === 'research'
                  ? 'border-brand-clay/60 shadow-floating ring-1 ring-brand-clay/20'
                  : 'border-hairline-light-strong dark:border-hairline-dark-strong shadow-card'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted pb-3 border-b border-hairline-light dark:border-hairline-dark">
                  <span className="inline-flex items-center gap-1.5 text-brand-azure font-semibold">
                    <FileText className="w-3 h-3" />
                    MEMORANDUM · .DOCX
                  </span>
                  <span>PAGE 1 OF 4</span>
                </div>
                <h3 className="font-serif text-2xl text-ink-primary dark:text-ink-dark leading-tight mt-3">
                  Enterprise Expansion & Margin Discipline
                </h3>
                <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed mt-2">
                  Cross-referencing Q4 pipeline velocity against Bessemer Cloud Index medians indicates a <strong className="text-ink-primary dark:text-ink-dark">1.45× Magic Number</strong> when enterprise ACV exceeds $38k.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between text-[10px] font-mono text-ink-muted">
                <span>Sources: SEC EDGAR · FRED</span>
                <span className="text-brand-forest">Verified</span>
              </div>
            </motion.div>

            {/* OBJECT 3: Vector Chart Surface (Cols 1-6) */}
            <motion.div
              onClick={() => setFocusedObject('chart')}
              animate={{
                scale: focusedObject === 'chart' ? 1.01 : 0.99,
                opacity: focusedObject === 'chart' ? 1 : 0.78,
              }}
              transition={{ duration: 0.25 }}
              className={`lg:col-span-6 cursor-pointer rounded-2xl bg-surface-white dark:bg-surface-dark border p-5 text-left transition-shadow ${
                focusedObject === 'chart'
                  ? 'border-brand-clay/60 shadow-floating ring-1 ring-brand-clay/20'
                  : 'border-hairline-light-strong dark:border-hairline-dark-strong shadow-card'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="font-mono font-semibold text-ink-primary dark:text-ink-dark inline-flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-brand-clay" />
                  Cash Flow vs. Net ARR ($M)
                </span>
                <span className="font-mono text-[10px] text-brand-forest">+84.6% YoY</span>
              </div>

              <div className="h-28 flex items-end gap-3 pt-2 border-b border-hairline-light dark:border-hairline-dark pb-2">
                {[
                  { label: 'Q1', arr: 52, fcf: 14 },
                  { label: 'Q2', arr: 64, fcf: 22 },
                  { label: 'Q3', arr: 79, fcf: 34 },
                  { label: 'Q4', arr: 96, fcf: 46 },
                ].map((bar) => (
                  <div key={bar.label} className="flex-1 flex items-end gap-1 h-full">
                    <div
                      className="flex-1 bg-ink-primary dark:bg-ink-dark rounded-t-md transition-all"
                      style={{ height: `${bar.arr}%` }}
                    />
                    <div
                      className="flex-1 bg-brand-clay rounded-t-md transition-all"
                      style={{ height: `${bar.fcf}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-ink-muted pt-2">
                <span>Q1 2026</span>
                <span>Q2 2026</span>
                <span>Q3 2026</span>
                <span>Q4 2026</span>
              </div>
            </motion.div>

            {/* OBJECT 4: Authentic Dark 16:9 Presentation Slide (Cols 7-12) */}
            <motion.div
              onClick={() => setFocusedObject('presentation')}
              animate={{
                scale: focusedObject === 'presentation' ? 1.01 : 0.99,
                opacity: focusedObject === 'presentation' ? 1 : 0.78,
              }}
              transition={{ duration: 0.25 }}
              className={`lg:col-span-6 cursor-pointer rounded-2xl bg-ink-primary text-white dark:bg-[#08090B] border p-5 text-left flex flex-col justify-between transition-shadow ${
                focusedObject === 'presentation'
                  ? 'border-brand-clay shadow-floating ring-1 ring-brand-clay/30'
                  : 'border-hairline-dark-strong shadow-card'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-white/55">
                <span className="inline-flex items-center gap-1.5 text-brand-clay font-semibold">
                  <Presentation className="w-3 h-3" />
                  SERIES_B_BOARD_DECK.PPTX
                </span>
                <span>SLIDE 06 · 16:9</span>
              </div>

              <div className="my-3">
                <h4 className="font-display text-lg sm:text-xl font-medium text-white leading-snug">
                  Free cash flow expands to +$1.9M in Q4 as gross margin hits 84.2%.
                </h4>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[10px] font-mono text-white/60">
                <span>Bound cell: FY26_Operating_Model.xlsx!D4</span>
                <span>Speaker notes attached</span>
              </div>
            </motion.div>
          </div>

          {/* Bottom Focused Explanation Strip */}
          <div className="mt-6 pt-5 border-t border-hairline-light dark:border-hairline-dark flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
            <div>
              <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark">
                {meta[focusedObject].label}
              </span>
              <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark mt-0.5">
                {meta[focusedObject].detail}
              </p>
            </div>
            <span className="text-[11px] font-mono text-ink-muted shrink-0">
              4 objects · 1 shared project graph
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
