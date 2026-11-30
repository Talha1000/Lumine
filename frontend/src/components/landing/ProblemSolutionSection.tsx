'use client';

import React from 'react';
import { XCircle, CheckCircle2, Split, Layers, Link as LinkIcon, Database, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const ProblemSolutionSection: React.FC = () => {
  return (
    <section className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle/50 dark:bg-canvas-dark-subtle/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-14 text-left">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            The Structural Challenge
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary-light dark:text-ink-primary-dark leading-tight">
            Knowledge work is broken across fragmented tools. Lumine brings it together.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
            Today, critical business thinking starts in chat, gets translated manually into complex spreadsheet cells, pasted into detached slide decks, and summarized in stale documents.
          </p>
        </div>

        {/* Side-by-Side Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          
          {/* Left: The Legacy Fragmented Reality */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4 text-rose-600 dark:text-rose-400">
                <XCircle className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">
                  The Fragmented Stack
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark block mb-1">
                    1. Isolated Chatbots
                  </span>
                  AI assistants answer questions in isolation but cannot build lasting formulas, live models, or persistent projects.
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark block mb-1">
                    2. Cryptic Cell References
                  </span>
                  Traditional spreadsheets trap business logic inside confusing coordinate formulas (e.g. <code className="text-[11px] font-mono">SUM(Sheet3!B12:E12)</code>) that break on handoff.
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark block mb-1">
                    3. Stale Deck Exports
                  </span>
                  Numbers in board presentations drift away from the underlying spreadsheet the second a variable changes.
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-hairline-light dark:border-hairline-dark text-xs text-ink-muted-light dark:text-ink-muted-dark">
              Result: Manual copy-pasting, auditing risks, and hours lost reconciling out-of-sync documents.
            </div>
          </div>

          {/* Right: Lumine's Connected Spatial Workspace */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-surface-dark border border-neutral-900/20 dark:border-white/20 shadow-spatial flex flex-col justify-between ring-1 ring-neutral-900/5 dark:ring-white/5">
            <div>
              <div className="flex items-center gap-2 mb-4 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">
                  The Lumine Operating System
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark block mb-1">
                    1. Natural-Language Business Formulas
                  </span>
                  Write transparent models using plain English: <code className="formula-pill">ARR = Reps × Quota × (1 - Churn)</code>. Simple to read, impossible to break.
                </div>

                <div className="p-3.5 rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark block mb-1">
                    2. Connected Work Objects
                  </span>
                  Conversations, assumptions, models, trajectory charts, and executive decks exist on one linked canvas.
                </div>

                <div className="p-3.5 rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark block mb-1">
                    3. Real-Time Dynamic Binding
                  </span>
                  Slide decks, Word summaries, and Excel workbooks stay automatically synchronized to the living model.
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Full bi-directional synchronization
              </span>
              <Link
                href="/workspace"
                className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark hover:underline flex items-center gap-1"
              >
                <span>Experience it</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
