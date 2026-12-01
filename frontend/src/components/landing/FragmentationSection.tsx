'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { LumineLogo } from '../brand/LumineLogo';

export const FragmentationSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'center center'],
  });

  // Scroll-driven convergence: scattered chaos -> disciplined alignment
  const rot1 = useTransform(scrollYProgress, [0, 1], [-10, 0]);
  const x1 = useTransform(scrollYProgress, [0, 1], [-36, 0]);
  const y1 = useTransform(scrollYProgress, [0, 1], [-24, 0]);

  const rot2 = useTransform(scrollYProgress, [0, 1], [9, 0]);
  const x2 = useTransform(scrollYProgress, [0, 1], [34, 0]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-18, 0]);

  const rot3 = useTransform(scrollYProgress, [0, 1], [-7, 0]);
  const x3 = useTransform(scrollYProgress, [0, 1], [-24, 0]);
  const y3 = useTransform(scrollYProgress, [0, 1], [28, 0]);

  const rot4 = useTransform(scrollYProgress, [0, 1], [8, 0]);
  const x4 = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const y4 = useTransform(scrollYProgress, [0, 1], [22, 0]);

  const connectorOpacity = useTransform(scrollYProgress, [0.4, 0.95], [0, 1]);

  return (
    <section
      ref={containerRef}
      className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Editorial Thesis (Cols 1-5) */}
          <div className="lg:col-span-5 text-left space-y-6">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block">
              01 · Why Work Breaks
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.08]">
              Thinking happens in one place.{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                Execution splinters across five.
              </span>
            </h2>
            <p className="text-[15px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              A strategic prompt starts in a chat window, gets hand-copied into brittle <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-canvas-light-subtle dark:bg-surface-dark">#REF!</code> spreadsheets, screenshotted into slides, and summarized in out-of-date memos.
            </p>

            {/* Editorial Line-by-Line Contrast (no repetitive cards) */}
            <div className="pt-4 border-t border-hairline-light dark:border-hairline-dark space-y-4 text-xs">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono text-ink-muted">LEGACY WORKFLOW</span>
                <span className="text-ink-secondary dark:text-ink-secondary-dark text-right">
                  Manual copy-paste · Stale numbers · Broken formulas
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-3 border-t border-hairline-light dark:border-hairline-dark">
                <span className="font-mono text-brand-clay font-semibold">LUMINE CANVAS</span>
                <span className="text-ink-primary dark:text-ink-dark font-medium text-right">
                  Single source of truth · Real OpenXML exports
                </span>
              </div>
            </div>
          </div>

          {/* Right Scroll-Choreographed Convergence Stage (Cols 6-12) */}
          <div className="lg:col-span-7 relative">
            <div className="relative p-6 sm:p-10 rounded-[28px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark bg-spatial-grid">
              {/* Central Hub Badge */}
              <motion.div
                style={{ opacity: connectorOpacity }}
                className="flex items-center justify-center mb-6"
              >
                <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card">
                  <LumineLogo size={20} showWordmark={false} />
                  <span className="text-xs font-medium text-ink-primary dark:text-ink-dark">
                    Converged into Unified Workspace
                  </span>
                </div>
              </motion.div>

              {/* 4 Fragmented Objects that Straighten & Align on Scroll */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.div
                  style={{ rotate: rot1, x: x1, y: y1 }}
                  className="p-4 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card text-left"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-2">
                    <span>CHAT THREAD #42</span>
                    <span className="text-brand-clay">Context</span>
                  </div>
                  <p className="text-xs font-medium text-ink-primary dark:text-ink-dark">
                    Isolated AI conversations lose project assumptions when switching tools.
                  </p>
                </motion.div>

                <motion.div
                  style={{ rotate: rot2, x: x2, y: y2 }}
                  className="p-4 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card text-left"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-2">
                    <span>MODEL_V8_FINAL.XLSX</span>
                    <span className="text-brand-forest">Formulas</span>
                  </div>
                  <div className="font-mono text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
                    <span className="line-through opacity-50 mr-2">=SUM(B14:G14)</span>
                    <span className="text-brand-clay font-semibold">Revenue - OpEx</span>
                  </div>
                </motion.div>

                <motion.div
                  style={{ rotate: rot3, x: x3, y: y3 }}
                  className="p-4 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card text-left"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-2">
                    <span>BOARD_DECK.PPTX</span>
                    <span className="text-brand-ochre">Slides</span>
                  </div>
                  <p className="text-xs font-medium text-ink-primary dark:text-ink-dark">
                    16:9 presentation frames stay synchronized to the active model.
                  </p>
                </motion.div>

                <motion.div
                  style={{ rotate: rot4, x: x4, y: y4 }}
                  className="p-4 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card text-left"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-2">
                    <span>MEMO_DRAFT.DOCX</span>
                    <span className="text-brand-azure">Narrative</span>
                  </div>
                  <p className="text-xs font-medium text-ink-primary dark:text-ink-dark">
                    Executive reports carry live SEC EDGAR & FRED citations.
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
