'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calculator, Search, FileCheck2 } from 'lucide-react';

interface FlowExample {
  id: string;
  directive: string;
  tools: string[];
  deliverableType: string;
  title: string;
  metrics: Array<{ label: string; value: string }>;
  excerpt: string;
}

const EXAMPLES: FlowExample[] = [
  {
    id: 'saas',
    directive: 'Build a 3-year SaaS ARR forecast with hiring ramp & churn sensitivity',
    tools: ['calculate_metrics', 'business_research (BVP Cloud)'],
    deliverableType: 'Spreadsheet Pro-Forma (.xlsx)',
    title: '3-Year SaaS ARR & Quota Capacity Model',
    metrics: [
      { label: 'Year 1 Net ARR', value: '$10.86M' },
      { label: 'Year 3 Exit ARR', value: '$25.19M' },
      { label: 'Net Retention', value: '124.5%' },
    ],
    excerpt:
      'Sheet 1 models ramp-adjusted AE capacity across 3 pricing tiers; Sheet 2 computes CAC payback sensitivity against +/- 1.5% churn.',
  },
  {
    id: 'deck',
    directive: 'Create a 10-slide Series B board presentation with unit economics',
    tools: ['business_research (SEC EDGAR)', 'deck_architect'],
    deliverableType: '16:9 Vector Deck (.pptx)',
    title: 'Series B Institutional Expansion Deck',
    metrics: [
      { label: 'Slide Format', value: '16:9 Native' },
      { label: 'Gross Margin', value: '82.4%' },
      { label: 'Magic Number', value: '1.45×' },
    ],
    excerpt:
      'Includes Executive Summary, TAM/SAM/SOM Sizing, Cohort Retention Curve, Competitive Landscape, Capital Allocation, and Speaker Notes.',
  },
  {
    id: 'memo',
    directive: 'Draft a hospital inpatient capacity & clinical staffing governance plan',
    tools: ['business_research (Healthcare KPIs)', 'document_synthesizer'],
    deliverableType: 'Executive Brief (.docx + .pdf)',
    title: 'Clinical Ward Capacity & Compliance Plan',
    metrics: [
      { label: 'Target Occupancy', value: '84.0%' },
      { label: 'Compliance Frame', value: 'HIPAA · CMS' },
      { label: 'Citations', value: '6 Sources' },
    ],
    excerpt:
      'Structures shift-level nurse-to-patient ratios, seasonal surge buffers, payer mix revenue sensitivity, and regulatory audit controls.',
  },
];

export const IntelligenceFlowSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = EXAMPLES[activeIdx];

  return (
    <section className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle/60 dark:bg-canvas-dark-subtle/60">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Selectable Business Directives (Cols 1-5) */}
          <div className="lg:col-span-5 text-left space-y-6">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
                03 · Intelligence That Moves Work
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.08]">
                Direct intent in.{' '}
                <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                  Structured output out.
                </span>
              </h2>
              <p className="mt-3 text-sm text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                Choose a prompt below to trace how Lumine dispatches quantitative computation, grounds industry data, and renders a native file.
              </p>
            </div>

            <div className="divide-y divide-hairline-light dark:divide-hairline-dark border-t border-b border-hairline-light dark:border-hairline-dark">
              {EXAMPLES.map((item, idx) => {
                const isSelected = activeIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full py-4 text-left transition-colors flex items-start gap-3 group ${
                      isSelected
                        ? 'text-ink-primary dark:text-ink-dark'
                        : 'text-ink-muted hover:text-ink-secondary dark:hover:text-ink-secondary-dark'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] mt-0.5 transition-colors ${
                        isSelected ? 'text-brand-clay font-semibold' : 'text-ink-muted'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <div className="flex-1">
                      <p className={`text-sm leading-snug ${isSelected ? 'font-medium' : 'font-normal'}`}>
                        &ldquo;{item.directive}&rdquo;
                      </p>
                      <span className="text-[10px] font-mono text-ink-muted mt-1 block">
                        &rarr; {item.deliverableType}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Animated Transformation Pipeline (Cols 6-12) */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong p-6 sm:p-8 shadow-spatial text-left">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  {/* Step 1: Directive */}
                  <div className="pb-4 border-b border-hairline-light dark:border-hairline-dark">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block mb-1">
                      1. USER DIRECTIVE
                    </span>
                    <p className="text-sm font-medium text-ink-primary dark:text-ink-dark">
                      {current.directive}
                    </p>
                  </div>

                  {/* Step 2: Autonomous Tool Activity */}
                  <div className="pb-4 border-b border-hairline-light dark:border-hairline-dark">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block mb-2.5">
                      2. AI ORCHESTRATION & TOOL DISPATCH
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {current.tools.map((tool, tIdx) => (
                        <span
                          key={tIdx}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-canvas-light-subtle dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark font-mono text-[11px] text-ink-primary dark:text-ink-dark"
                        >
                          {tIdx === 0 ? (
                            <Calculator className="w-3 h-3 text-brand-clay" />
                          ) : (
                            <Search className="w-3 h-3 text-brand-forest" />
                          )}
                          <span>{tool}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Step 3: Resulting Business Deliverable */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-brand-clay font-semibold block">
                          3. GENERATED WORK ARTIFACT · {current.deliverableType}
                        </span>
                        <h3 className="text-lg font-display font-semibold text-ink-primary dark:text-ink-dark mt-0.5">
                          {current.title}
                        </h3>
                      </div>
                      <FileCheck2 className="w-5 h-5 text-brand-forest shrink-0" />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {current.metrics.map((m, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark"
                        >
                          <span className="text-[10px] font-mono text-ink-muted block truncate">
                            {m.label}
                          </span>
                          <span className="text-sm sm:text-base font-mono font-semibold text-ink-primary dark:text-ink-dark mt-0.5 block">
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                      {current.excerpt}
                    </p>

                    <div className="pt-2 flex justify-end">
                      <Link
                        href={`/workspace?prompt=${encodeURIComponent(current.directive)}`}
                        className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5 btn-tactile"
                      >
                        <span>Run this Directive in Lumine</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
