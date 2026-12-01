'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { LumineLogo } from '../brand/LumineLogo';
import { FileText, Check, FileSpreadsheet } from 'lucide-react';

export const SpatialConvergenceSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'center 0.4'],
  });

  const centerScale = useTransform(scrollYProgress, [0, 1], [0.82, 1]);
  const spreadOpacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.45, 0.9, 1]);
  const leftShift = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const rightShift = useTransform(scrollYProgress, [0, 1], [-24, 0]);
  const verticalLift = useTransform(scrollYProgress, [0, 1], [18, 0]);

  return (
    <section
      id="workspace"
      ref={sectionRef}
      className="py-24 md:py-36 overflow-hidden border-t border-hairline-light dark:border-hairline-dark"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Quiet Editorial Centerpiece */}
        <motion.div
          style={{ scale: centerScale }}
          className="max-w-xl mx-auto text-center mb-16 md:mb-20"
        >
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-canvas-light-subtle dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark mb-7 shadow-card">
            <LumineLogo size={22} showWordmark={false} />
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.035em] text-ink-primary dark:text-ink-dark leading-[1.08]">
            Work falls apart between disconnected tools.{' '}
            <span className="text-ink-secondary dark:text-ink-secondary-dark">
              Give every decision space to connect.
            </span>
          </h2>
        </motion.div>

        {/* Heterogeneous Floating Object Field (Different forms, angles, surfaces) */}
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-center">
          {/* Left Column Group */}
          <motion.div
            style={{ opacity: spreadOpacity, x: leftShift }}
            className="md:col-span-4 space-y-5 text-left"
          >
            {/* Editorial Research Quote Note */}
            <div className="bg-canvas-light-subtle dark:bg-surface-dark p-5 rounded-2xl border-l-2 border-brand-clay shadow-card -rotate-[1.25deg]">
              <p className="font-serif italic text-[15px] text-ink-primary dark:text-ink-dark leading-relaxed">
                &ldquo;Opening owned flagship doors in Copenhagen before wholesale keeps gross margin intact during Year 1 ramp.&rdquo;
              </p>
              <div className="mt-3 text-[11px] text-ink-muted">
                Field note · Retail Research
              </div>
            </div>

            {/* Slim Document Pill */}
            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card text-xs rotate-[0.75deg]">
              <FileText className="w-3.5 h-3.5 text-brand-clay shrink-0" />
              <span className="font-medium text-ink-primary dark:text-ink-dark">Nordic_Expansion_Memo.docx</span>
              <span className="text-ink-muted">14 pages</span>
            </div>
          </motion.div>

          {/* Center Column Group */}
          <motion.div
            style={{ opacity: spreadOpacity, y: verticalLift }}
            className="md:col-span-4 space-y-5 text-left"
          >
            {/* Clean Mini Spreadsheet Slip */}
            <div className="bg-surface-white dark:bg-surface-dark rounded-2xl p-5 shadow-float border border-hairline-light dark:border-hairline-dark">
              <div className="flex items-center justify-between text-[11px] text-ink-muted mb-3">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary dark:text-ink-dark">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-brand-forest" />
                  Store P&amp;L Summary
                </span>
                <span>Year 1–3</span>
              </div>
              <div className="divide-y divide-hairline-light dark:divide-hairline-dark text-xs font-tabular">
                <div className="py-2 flex justify-between">
                  <span className="text-ink-secondary dark:text-ink-secondary-dark">Gross revenue</span>
                  <span className="font-semibold text-ink-primary dark:text-ink-dark">$5.37M</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-ink-secondary dark:text-ink-secondary-dark">Gross profit (68%)</span>
                  <span className="font-semibold text-brand-forest">$3.65M</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-ink-secondary dark:text-ink-secondary-dark">Capex payback</span>
                  <span className="font-semibold text-ink-primary dark:text-ink-dark">9 months</span>
                </div>
              </div>
            </div>

            {/* Warm Tinted Color / Margin Swatch Object */}
            <div className="rounded-2xl bg-[#2E5448] text-white p-4 shadow-card flex items-center justify-between rotate-[1deg]">
              <div>
                <div className="text-[11px] text-white/70">Target blend</div>
                <div className="text-sm font-medium mt-0.5">68% Direct Margin</div>
              </div>
              <div className="text-xs font-tabular bg-white/15 px-2.5 py-1 rounded-full">
                In target
              </div>
            </div>
          </motion.div>

          {/* Right Column Group */}
          <motion.div
            style={{ opacity: spreadOpacity, x: rightShift }}
            className="md:col-span-4 space-y-5 text-left"
          >
            {/* Dark Checklist Pill */}
            <div className="bg-[#181A1E] text-[#F4F4F2] rounded-2xl p-5 shadow-float rotate-[1.2deg]">
              <div className="text-[11px] text-[#9BA0A8] mb-3">Board packet readiness</div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-white text-[#121315] inline-flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Reconcile lease assumptions</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-white text-[#121315] inline-flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>Export multi-tab .xlsx workbook</span>
                </div>
                <div className="flex items-center gap-2 text-[#9BA0A8]">
                  <span className="w-4 h-4 rounded-full border border-[#52565E] inline-block shrink-0" />
                  <span>Deliver 16:9 Q4 board deck</span>
                </div>
              </div>
            </div>

            {/* Plain-English Formula Pill */}
            <div className="bg-canvas-light-subtle dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-xl px-4 py-3 text-xs flex items-center justify-between -rotate-[0.75deg]">
              <span className="text-ink-secondary dark:text-ink-secondary-dark">Rule</span>
              <span className="font-medium text-ink-primary dark:text-ink-dark font-tabular">
                Revenue = Doors × Basket × Turn
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
