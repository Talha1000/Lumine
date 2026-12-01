'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

const STAGES = [
  {
    step: '01',
    name: 'Instruction',
    summary: 'Plain-English business goal entered in the console or loaded from a template.',
    artifact: 'Prompt + Project Context',
  },
  {
    step: '02',
    name: 'Intelligence',
    summary: 'Domain classification loads relevant financial rules, regulations, and macro anchors.',
    artifact: 'Domain Profile + Citations',
  },
  {
    step: '03',
    name: 'Analysis',
    summary: 'Quantitative math and CSV statistical profiling run through deterministic engines.',
    artifact: 'Verified Metrics + Variance',
  },
  {
    step: '04',
    name: 'Deliverable',
    summary: 'Structured spreadsheets, slides, documents, and Mermaid graphs synthesize side-by-side.',
    artifact: '.xlsx · .pptx · .docx · .svg',
  },
  {
    step: '05',
    name: 'Execution',
    summary: 'Edit versions directly on the canvas, test What-If assumptions, or export native OpenXML.',
    artifact: 'Versioned Project Asset',
  },
];

export const WorkflowSequenceSection: React.FC = () => {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <section className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle/45 dark:bg-canvas-dark-subtle/45">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 text-left">
        <div className="max-w-2xl mb-14">
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
            06 · How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.08]">
            From question to{' '}
            <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
              finished deliverable.
            </span>
          </h2>
        </div>

        {/* Continuous Horizontal Sequence Line */}
        <div className="relative">
          <div className="hidden lg:block absolute top-4 left-0 right-0 h-px bg-hairline-light-strong dark:bg-hairline-dark-strong">
            <motion.div
              className="h-full bg-brand-clay"
              animate={{ width: `${((activeStage + 1) / STAGES.length) * 100}%` }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {STAGES.map((stage, idx) => {
              const isSelected = idx === activeStage;
              const isPassed = idx <= activeStage;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  onMouseEnter={() => setActiveStage(idx)}
                  className="text-left group focus:outline-none"
                >
                  {/* Step Marker Node */}
                  <div className="flex items-center gap-3 mb-4 relative z-10">
                    <span
                      className={`w-8 h-8 rounded-full font-mono text-xs font-semibold flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-brand-clay text-white border-brand-clay scale-110'
                          : isPassed
                          ? 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary border-transparent'
                          : 'bg-surface-white dark:bg-surface-dark text-ink-muted border-hairline-light-strong dark:border-hairline-dark-strong'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <span className="lg:hidden h-px flex-1 bg-hairline-light dark:border-hairline-dark" />
                  </div>

                  {/* Stage Body */}
                  <div className="space-y-2 pr-2">
                    <h3
                      className={`text-base font-display font-medium transition-colors ${
                        isSelected
                          ? 'text-ink-primary dark:text-ink-dark'
                          : 'text-ink-secondary dark:text-ink-secondary-dark'
                      }`}
                    >
                      {stage.name}
                    </h3>
                    <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                      {stage.summary}
                    </p>
                    <span className="inline-block text-[10px] font-mono text-brand-clay pt-1">
                      {stage.artifact}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
