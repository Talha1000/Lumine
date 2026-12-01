'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface DomainExample {
  id: string;
  label: string;
  headline: string;
  summary: string;
  sampleOutput: string;
  metrics: Array<{ label: string; value: string }>;
  prompt: string;
}

export const ApplicationsTemplatesSection: React.FC = () => {
  const domains: DomainExample[] = [
    {
      id: 'technology',
      label: 'Technology',
      headline: 'Capacity planning & architecture reviews',
      summary: 'Connect hiring ramps, quota yield, and cloud infrastructure schematics before board reviews.',
      sampleOutput: 'Sample workflow · SaaS Scaling Plan',
      metrics: [
        { label: 'Net retention target', value: '118%' },
        { label: 'Payback window', value: '11 mo' },
        { label: 'Deliverables', value: 'XLSX + PPTX' },
      ],
      prompt: 'Create a 3-year SaaS capacity model and board strategy deck with unit economics.',
    },
    {
      id: 'finance',
      label: 'Finance & Advisory',
      headline: 'Valuation cases & executive memos',
      summary: 'Build scenario tables, sensitivity ranges, and structured client commentary from uploaded statements.',
      sampleOutput: 'Sample workflow · Acquisition Brief',
      metrics: [
        { label: 'Scenario range', value: 'Base / Upside' },
        { label: 'Working sheets', value: '4 linked tabs' },
        { label: 'Deliverables', value: 'DOCX + XLSX' },
      ],
      prompt: 'Draft an acquisition evaluation memo and 3-scenario financial workbook.',
    },
    {
      id: 'healthcare',
      label: 'Healthcare',
      headline: 'Clinic staffing & capacity flow',
      summary: 'Model patient throughput, scheduling bottlenecks, and compliance procedures in clear plain language.',
      sampleOutput: 'Sample workflow · Outpatient Rollout',
      metrics: [
        { label: 'Throughput gain', value: '+18% slots' },
        { label: 'SOP format', value: 'Word & PDF' },
        { label: 'Process diagram', value: 'Vector SVG' },
      ],
      prompt: 'Model regional clinic patient capacity and write an operational SOP.',
    },
    {
      id: 'retail',
      label: 'Retail & Operations',
      headline: 'Store economics & inventory planning',
      summary: 'Evaluate new store openings, basket economics, and supplier lead times across regions.',
      sampleOutput: 'Sample workflow · Regional Store Case',
      metrics: [
        { label: 'Store count', value: '12 doors' },
        { label: 'Blended margin', value: '68%' },
        { label: 'Deliverables', value: 'Model + Deck' },
      ],
      prompt: 'Build a regional retail expansion financial model and executive presentation.',
    },
    {
      id: 'consulting',
      label: 'Consulting',
      headline: 'Client deliverables built together',
      summary: 'Move straight from CSV diagnostic findings to clean strategy briefs and client-ready slides.',
      sampleOutput: 'Sample workflow · GTM Diagnostic',
      metrics: [
        { label: 'CSV profiling', value: 'Automated' },
        { label: 'Client packet', value: 'Brief + Deck' },
        { label: 'Version safety', value: 'Snapshots' },
      ],
      prompt: 'Analyze quarterly revenue CSV trends and draft a client GTM turnaround brief.',
    },
  ];

  const blueprints = [
    {
      title: 'Three-Year Financial Forecast & Hiring Plan',
      category: 'Spreadsheet + Brief',
      prompt: 'Build a 3-year financial projection with headcount, gross margin, and cash runway.',
    },
    {
      title: 'Board Strategy Presentation & Executive Narrative',
      category: '16:9 Deck',
      prompt: 'Create a 10-slide board strategy deck summarizing quarterly growth, risks, and Q4 initiatives.',
    },
    {
      title: 'Enterprise Operations Workflow & Cloud Diagram',
      category: 'Vector Diagram',
      prompt: 'Design a clean enterprise services and data flow architecture diagram with explanation.',
    },
    {
      title: 'Quarterly Revenue & Margin CSV Audit',
      category: 'Data Analysis',
      prompt: 'Analyze revenue by segment and region, highlighting margin drivers and outliers.',
    },
    {
      title: 'Product Launch Go-to-Market Plan',
      category: 'Document Studio',
      prompt: 'Draft a structured go-to-market strategy brief covering positioning, channels, and 90-day milestones.',
    },
  ];

  const [selectedDomain, setSelectedDomain] = useState(domains[0].id);
  const current = domains.find((d) => d.id === selectedDomain) || domains[0];

  return (
    <section
      id="templates"
      className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle/45 dark:bg-canvas-dark-subtle/45"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-24">
        {/* Part 1: Domain Adaptation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start text-left">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-ink-primary dark:text-ink-dark leading-[1.08]">
              Adaptable across business domains.
            </h2>
            <p className="text-sm sm:text-[15px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Switch workspace focus so terminology, model structures, and export formats match how your team actually operates.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {domains.map((d) => {
                const active = d.id === current.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDomain(d.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
                      active
                        ? 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary'
                        : 'bg-surface-white dark:bg-surface-dark text-ink-secondary dark:text-ink-secondary-dark border border-hairline-light dark:border-hairline-dark hover:text-ink-primary dark:hover:text-ink-dark'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark p-6 sm:p-8 shadow-card space-y-6"
              >
                <div className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span>{current.sampleOutput}</span>
                  <span>Illustrative context</span>
                </div>

                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-medium text-ink-primary dark:text-ink-dark tracking-tight">
                    {current.headline}
                  </h3>
                  <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                    {current.summary}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-hairline-light dark:border-hairline-dark">
                  {current.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="text-[11px] text-ink-muted">{m.label}</div>
                      <div className="text-sm sm:text-base font-semibold text-ink-primary dark:text-ink-dark font-tabular mt-1">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <Link
                    href={`/workspace?prompt=${encodeURIComponent(current.prompt)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay transition-colors"
                  >
                    <span>Try this workflow in Lumine</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Part 2: Minimal Editorial Template Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start text-left pt-12 border-t border-hairline-light dark:border-hairline-dark">
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark">
              Start from a working blueprint.
            </h3>
            <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Every template opens directly in the workspace with your structure ready to edit and export.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-hairline-light dark:divide-hairline-dark border-t border-b border-hairline-light dark:border-hairline-dark">
            {blueprints.map((item) => (
              <Link
                key={item.title}
                href={`/workspace?prompt=${encodeURIComponent(item.prompt)}`}
                className="py-4.5 py-5 flex items-center justify-between gap-4 group hover:px-2 transition-all"
              >
                <div>
                  <div className="text-sm sm:text-[15px] font-medium text-ink-primary dark:text-ink-dark group-hover:text-brand-clay transition-colors">
                    {item.title}
                  </div>
                  <div className="text-xs text-ink-muted mt-0.5">{item.category}</div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-ink-primary dark:group-hover:text-ink-dark shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
