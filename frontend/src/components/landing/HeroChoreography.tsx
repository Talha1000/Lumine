'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Sliders, FileText, Presentation, Table, Sparkles, CheckCircle2 } from 'lucide-react';

export const HeroChoreography: React.FC = () => {
  const [salesReps, setSalesReps] = useState(14);
  const [quotaPerRep, setQuotaPerRep] = useState(650);
  const [activeSlide, setActiveSlide] = useState(0);

  // Cycle deck slide subtly to show living multi-deliverable evolution
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const model = useMemo(() => {
    const gross = salesReps * quotaPerRep * 1000;
    const netArr = gross * 1.25 * 0.955; // Enterprise tier + 4.5% churn
    const y1 = +(netArr / 1_000_000).toFixed(1);
    const y2 = +((netArr * 1.56) / 1_000_000).toFixed(1);
    const y3 = +((netArr * 2.32) / 1_000_000).toFixed(1);
    const runway = Math.min(36, Math.max(14, Math.round(18 + y1 * 1.1)));
    return { y1, y2, y3, runway, netArrMillions: (netArr / 1_000_000).toFixed(2) };
  }, [salesReps, quotaPerRep]);

  const slides = [
    { tag: 'SLIDE 02 · CAPACITY', title: `Scaling to $${model.y1}M ARR with ${salesReps} AEs` },
    { tag: 'SLIDE 05 · ECONOMICS', title: `Net Retention 126% · ${model.runway}-Month Runway` },
    { tag: 'SLIDE 08 · YEAR 3', title: `$${model.y3}M Projected Exit Run-Rate` },
  ];

  // Dynamic SVG trajectory curve coordinates
  const svgPoints = useMemo(() => {
    const scale = (v: number) => Math.max(12, 110 - Math.min(98, (v / 60) * 98));
    return {
      p0: [16, 98],
      p1: [110, scale(model.y1)],
      p2: [204, scale(model.y2)],
      p3: [298, scale(model.y3)],
    };
  }, [model]);

  const curvePath = `M ${svgPoints.p0[0]} ${svgPoints.p0[1]} C 62 ${svgPoints.p0[1]}, 72 ${svgPoints.p1[1]}, ${svgPoints.p1[0]} ${svgPoints.p1[1]} S 164 ${svgPoints.p2[1]}, ${svgPoints.p2[0]} ${svgPoints.p2[1]} S 254 ${svgPoints.p3[1]}, ${svgPoints.p3[0]} ${svgPoints.p3[1]}`;

  return (
    <div className="relative rounded-[28px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark bg-architectural-grain overflow-hidden shadow-spatial">
      {/* Subtle Architectural Chrome Bar */}
      <div className="h-11 px-5 border-b border-hairline-light dark:border-hairline-dark bg-surface-white/80 dark:bg-surface-dark/80 backdrop-blur-md flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-ink-subtle dark:bg-ink-subtle-dark" />
            <span className="w-2 h-2 rounded-full bg-ink-subtle dark:bg-ink-subtle-dark" />
            <span className="w-2 h-2 rounded-full bg-ink-subtle dark:bg-ink-subtle-dark" />
          </div>
          <span className="font-mono text-ink-secondary dark:text-ink-secondary-dark">
            emea-series-b-expansion.lumine
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-forest animate-pulse" />
            Product Demonstration · Live Linked Workspace
          </span>
          <Link
            href="/workspace"
            className="text-ink-primary dark:text-ink-dark font-medium hover:text-brand-clay transition-colors inline-flex items-center gap-1"
          >
            <span>Open Workspace</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Spatial Composition Stage */}
      <div className="relative p-5 sm:p-8 lg:p-10 min-h-[540px]">
        {/* Subtle Vector Connection Threads (Desktop Layer) */}
        <svg
          className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none opacity-45 dark:opacity-35"
          viewBox="0 0 1120 520"
          fill="none"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M 275 88 C 360 88, 340 165, 415 165"
            stroke="#C2592B"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            initial={{ opacity: 0, strokeDashoffset: 24 }}
            animate={{ opacity: 1, strokeDashoffset: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d="M 225 130 C 225 190, 195 215, 195 265"
            stroke="currentColor"
            className="text-ink-muted"
            strokeWidth="1"
            strokeDasharray="3 3"
            initial={{ opacity: 0, strokeDashoffset: 24 }}
            animate={{ opacity: 1, strokeDashoffset: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d="M 755 215 C 805 215, 810 155, 855 155"
            stroke="#C2592B"
            strokeWidth="1.25"
            strokeDasharray={320}
            initial={{ strokeDashoffset: 320, opacity: 0 }}
            animate={{ strokeDashoffset: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d="M 755 320 C 815 320, 825 365, 875 365"
            stroke="currentColor"
            className="text-ink-muted"
            strokeWidth="1"
            strokeDasharray="3 3"
            initial={{ opacity: 0, strokeDashoffset: 24 }}
            animate={{ opacity: 1, strokeDashoffset: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* LEFT COLUMN (Cols 1-4): Instruction + Overlapping Editorial Research Sheet */}
          <div className="lg:col-span-4 space-y-5 relative z-10">
            {/* 1. Business Instruction Origin */}
            <motion.div
              initial={{ opacity: 0, x: -24, y: -8 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="p-4 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-brand-clay font-semibold">
                  <Sparkles className="w-3 h-3" />
                  Business Directive
                </span>
                <span className="text-[10px] font-mono text-ink-muted">01 · Input</span>
              </div>
              <p className="text-[13px] font-medium text-ink-primary dark:text-ink-dark leading-snug">
                &ldquo;Assess EMEA enterprise expansion, model 3-year ARR quota capacity, and prepare the board deck.&rdquo;
              </p>
              <div className="mt-3 pt-2.5 border-t border-hairline-light dark:border-hairline-dark flex flex-wrap gap-1.5 text-[10px] font-mono text-ink-secondary dark:text-ink-secondary-dark">
                <span className="px-2 py-0.5 rounded bg-canvas-light-subtle dark:bg-canvas-dark">
                  SEC EDGAR
                </span>
                <span className="px-2 py-0.5 rounded bg-canvas-light-subtle dark:bg-canvas-dark">
                  FRED Macro
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-brand-forest">
                  Synthesized
                </span>
              </div>
            </motion.div>

            {/* 2. Overlapping Research Paper Brief */}
            <motion.div
              initial={{ opacity: 0, y: 24, rotate: -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: -1 }}
              whileHover={{ rotate: 0, y: -3 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:ml-3 p-5 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-spatial"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-ink-primary dark:text-ink-dark font-semibold">
                  <FileText className="w-3 h-3 text-brand-azure" />
                  RESEARCH BRIEF · .DOCX
                </span>
                <span>4 CITATIONS</span>
              </div>
              <h4 className="font-serif text-xl text-ink-primary dark:text-ink-dark leading-tight">
                EMEA Mid-Market Unit Economics Benchmark
              </h4>
              <p className="mt-2 text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                Public cloud peers averaging <strong className="text-ink-primary dark:text-ink-dark font-medium">124% NRR</strong> sustain CAC payback under 11 months when AE ramp stays below 4.5 months.
              </p>
              <div className="mt-3 p-2.5 rounded-lg bg-canvas-light dark:bg-canvas-dark border-l-2 border-brand-clay text-[11px] text-ink-primary dark:text-ink-dark">
                Linked output: <span className="font-mono font-semibold">${model.netArrMillions}M</span> Year 1 target feeds Section 3.
              </div>
            </motion.div>
          </div>

          {/* CENTER COLUMN (Cols 5-9): Living Spreadsheet & Interactive Trajectory */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative z-20 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-floating overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between gap-2 bg-canvas-light/70 dark:bg-canvas-dark/60">
              <div className="flex items-center gap-2 min-w-0">
                <Table className="w-3.5 h-3.5 text-brand-forest shrink-0" />
                <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark truncate">
                  GTM_ARR_Model.xlsx
                </span>
              </div>
              <span className="text-[10px] font-mono text-ink-muted shrink-0">
                3-Year Pro-Forma
              </span>
            </div>

            {/* Interactive Chart + Key Metric */}
            <div className="p-5 space-y-4">
              <div className="formula-pill w-full justify-between text-[11px]">
                <span className="text-brand-clay font-semibold">Net_ARR</span>
                <span className="text-ink-secondary dark:text-ink-secondary-dark truncate">
                  = Reps × Quota × 1.25 × (1 - Churn)
                </span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block">
                    Year 1 Net Retained ARR
                  </span>
                  <div className="text-3xl font-display font-semibold tracking-tight text-ink-primary dark:text-ink-dark font-tabular">
                    ${model.netArrMillions}M
                  </div>
                </div>
                <div className="text-right font-mono">
                  <span className="text-[10px] text-ink-muted block">YEAR 3 EXIT</span>
                  <span className="text-sm font-semibold text-brand-forest">
                    ${model.y3}M
                  </span>
                </div>
              </div>

              {/* Drawn SVG Curve */}
              <div className="relative h-32 w-full rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark p-2">
                <svg viewBox="0 0 320 120" className="w-full h-full overflow-visible">
                  <line x1="16" y1="30" x2="304" y2="30" stroke="currentColor" className="text-hairline-light dark:text-hairline-dark" strokeDasharray="2 3" />
                  <line x1="16" y1="65" x2="304" y2="65" stroke="currentColor" className="text-hairline-light dark:text-hairline-dark" strokeDasharray="2 3" />
                  <line x1="16" y1="100" x2="304" y2="100" stroke="currentColor" className="text-hairline-light dark:text-hairline-dark" />

                  <motion.path
                    d={curvePath}
                    fill="none"
                    stroke="#C2592B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={480}
                    initial={{ strokeDashoffset: 480 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  />

                  {[
                    { pt: svgPoints.p1, label: `Y1 $${model.y1}M` },
                    { pt: svgPoints.p2, label: `Y2 $${model.y2}M` },
                    { pt: svgPoints.p3, label: `Y3 $${model.y3}M` },
                  ].map((node, i) => (
                    <g key={i}>
                      <circle cx={node.pt[0]} cy={node.pt[1]} r="4" className="fill-surface-white dark:fill-surface-dark stroke-brand-clay" strokeWidth="2" />
                      <text
                        x={node.pt[0]}
                        y={node.pt[1] - 9}
                        textAnchor="middle"
                        className="fill-ink-primary dark:fill-ink-dark text-[9px] font-mono font-semibold"
                      >
                        {node.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Real Interactive What-If Controls */}
              <div className="pt-2 space-y-3 border-t border-hairline-light dark:border-hairline-dark">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary dark:text-ink-secondary-dark">
                    <Sliders className="w-3 h-3 text-brand-clay" />
                    Test assumptions live:
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">Interactive</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-ink-secondary dark:text-ink-secondary-dark">Quota AEs</span>
                      <span className="font-mono font-semibold text-ink-primary dark:text-ink-dark">{salesReps}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Hero Quota AEs"
                      min={6}
                      max={32}
                      value={salesReps}
                      onChange={(e) => setSalesReps(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-ink-secondary dark:text-ink-secondary-dark">Quota / AE</span>
                      <span className="font-mono font-semibold text-ink-primary dark:text-ink-dark">${quotaPerRep}k</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Hero Quota per AE"
                      min={450}
                      max={1050}
                      step={50}
                      value={quotaPerRep}
                      onChange={(e) => setQuotaPerRep(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (Cols 10-12): Widescreen Board Presentation + Execution Roadmap */}
          <div className="lg:col-span-3 space-y-5 relative z-10 lg:pt-4">
            {/* 3. Dark 16:9 Slide Deck Object */}
            <motion.div
              initial={{ opacity: 0, x: 24, rotate: 1.5 }}
              animate={{ opacity: 1, x: 0, rotate: 1 }}
              whileHover={{ rotate: 0, y: -3 }}
              transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl bg-ink-primary text-white dark:bg-[#08090B] border border-hairline-dark-strong p-4 shadow-floating space-y-3"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-white/60">
                <span className="inline-flex items-center gap-1.5 text-brand-clay font-semibold">
                  <Presentation className="w-3 h-3" />
                  BOARD DECK · .PPTX
                </span>
                <span>16:9</span>
              </div>

              <div className="min-h-[78px] flex flex-col justify-center">
                <span className="text-[9px] font-mono uppercase tracking-widest text-white/50">
                  {slides[activeSlide].tag}
                </span>
                <h5 className="text-sm font-display font-medium leading-snug mt-1 text-white">
                  {slides[activeSlide].title}
                </h5>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="flex gap-1">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Preview slide ${idx + 1}`}
                      className={`h-1 rounded-full transition-all ${
                        activeSlide === idx ? 'w-5 bg-brand-clay' : 'w-1.5 bg-white/25'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-mono text-emerald-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Synced
                </span>
              </div>
            </motion.div>

            {/* 4. Strategic Execution Roadmap Strip */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="p-4 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card space-y-2.5"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted">
                <span>EXECUTION TIMELINE</span>
                <span>Q3–Q4</span>
              </div>
              {[
                { q: 'Q3', text: `Onboard ${Math.round(salesReps * 0.6)} EMEA AEs` },
                { q: 'Q4', text: 'SOC 2 Type II + Frankfurt Hub' },
                { q: 'FY+1', text: `$${model.y2}M Milestone Gate` },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs">
                  <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-canvas-light-subtle dark:bg-canvas-dark text-brand-clay shrink-0">
                    {step.q}
                  </span>
                  <span className="text-ink-primary dark:text-ink-dark truncate font-medium">
                    {step.text}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
