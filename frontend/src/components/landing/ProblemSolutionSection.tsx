'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { XCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const ProblemSolutionSection: React.FC = () => {
  return (
    <section className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark bg-canvas-warm/30 dark:bg-canvas-dark/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-14 text-left"
        >
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            The Structural Challenge
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary dark:text-ink-dark leading-tight">
            Knowledge work is broken across fragmented tools. Lumine brings it together.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary dark:text-neutral-400 leading-relaxed">
            Today, critical business thinking starts in chat, gets translated manually into complex spreadsheet cells, pasted into detached slide decks, and summarized in stale documents.
          </p>
        </motion.div>

        {/* Side-by-Side Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          
          {/* Left: The Legacy Fragmented Reality */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            className="p-6 sm:p-8 rounded-3xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-spatial flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-4 text-rose-600 dark:text-rose-400">
                <XCircle className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">
                  The Fragmented Stack
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-ink-secondary dark:text-neutral-400 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary dark:text-ink-dark block mb-1">
                    1. Isolated Chatbots
                  </span>
                  AI assistants answer questions in isolation but cannot build lasting formulas, live models, or persistent projects.
                </div>

                <div className="p-3.5 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary dark:text-ink-dark block mb-1">
                    2. Cryptic Cell References
                  </span>
                  Traditional spreadsheets trap business logic inside confusing coordinate formulas (e.g. <code className="text-[11px] font-mono">SUM(Sheet3!B12:E12)</code>) that break on handoff.
                </div>

                <div className="p-3.5 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary dark:text-ink-dark block mb-1">
                    3. Stale Deck Exports
                  </span>
                  Numbers in board presentations drift away from the underlying spreadsheet the second a variable changes.
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-hairline-light dark:border-hairline-dark text-xs text-ink-muted">
              Result: Manual copy-pasting, auditing risks, and hours lost reconciling out-of-sync documents.
            </div>
          </motion.div>

          {/* Right: Lumine's Connected Spatial Workspace */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            className="p-6 sm:p-8 rounded-3xl bg-surface-white dark:bg-surface-dark border border-brand-clay/30 dark:border-brand-clay/40 shadow-spatial flex flex-col justify-between ring-1 ring-brand-clay/10"
          >
            <div>
              <div className="flex items-center gap-2 mb-4 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">
                  The Lumine Operating System
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-ink-secondary dark:text-neutral-400 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary dark:text-ink-dark block mb-1">
                    1. Natural-Language Business Formulas
                  </span>
                  Write transparent models using plain English: <code className="formula-pill">ARR = Reps × Quota × (1 - Churn)</code>. Simple to read, impossible to break.
                </div>

                <div className="p-3.5 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary dark:text-ink-dark block mb-1">
                    2. Connected Work Objects
                  </span>
                  Conversations, assumptions, models, trajectory charts, and executive decks exist on one linked canvas.
                </div>

                <div className="p-3.5 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                  <span className="font-semibold text-ink-primary dark:text-ink-dark block mb-1">
                    3. Real-Time Dynamic Binding
                  </span>
                  Slide decks, Word summaries, and Excel workbooks stay automatically synchronized to the living model.
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between text-xs text-ink-muted">
              <span className="text-brand-clay font-medium">Result: Complete clarity, speed, and mathematical trust.</span>
              <Link
                href="/workspace"
                className="font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay flex items-center gap-1 transition-colors"
              >
                <span>Try Lumine</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
};
