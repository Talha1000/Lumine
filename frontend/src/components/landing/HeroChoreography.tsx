'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FileText,
  FileSpreadsheet,
  Check,
  Circle,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';

/**
 * Spatial showcase centered around one grounded fictional expansion scenario:
 * Meridian Botanics — Nordic Launch.
 * Objects deliberately take different physical forms (a white prose brief with
 * inline live highlight, a dark checklist pill, a quiet spreadsheet slip,
 * slim file pills, an unboxed spline visual, and a crisp slide frame) rather
 * than uniform bordered dashboard cards.
 */
export const HeroChoreography: React.FC = () => {
  const [stores, setStores] = useState(12);
  const [avgTicket, setAvgTicket] = useState(86);
  const [checklist, setChecklist] = useState([true, true, false]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const projection = useMemo(() => {
    const ordersPerStoreYear = 5200;
    const y1Revenue = (stores * ordersPerStoreYear * avgTicket) / 1_000_000;
    const grossMargin = 0.68;
    const y1GrossProfit = y1Revenue * grossMargin;
    const y2Revenue = y1Revenue * 1.48;
    const y3Revenue = y2Revenue * 1.38;
    const paybackMonths = Math.max(5, Math.round(13 - avgTicket * 0.045));
    return {
      y1: +y1Revenue.toFixed(2),
      y2: +y2Revenue.toFixed(2),
      y3: +y3Revenue.toFixed(2),
      grossProfit: +y1GrossProfit.toFixed(2),
      paybackMonths,
    };
  }, [stores, avgTicket]);

  // Smooth SVG spline coordinates inside a 260x92 chart canvas with dynamic headroom
  const chartPath = useMemo(() => {
    const ceiling = Math.max(12, projection.y3 * 1.15);
    const scaleY = (val: number) => Math.max(10, 72 - (val / ceiling) * 60);
    const y0 = 70;
    const y1 = scaleY(projection.y1);
    const y2 = scaleY(projection.y2);
    const y3 = scaleY(projection.y3);
    return {
      d: `M 12 ${y0} C 52 ${y0}, 62 ${y1}, 96 ${y1} S 146 ${y2}, 178 ${y2} S 224 ${y3}, 248 ${y3}`,
      endY: y3,
      midY: y2,
      startY: y1,
    };
  }, [projection]);

  const deckSlides = [
    {
      kicker: 'Board Review · 01',
      headline: `${stores} Nordic retail doors deliver $${projection.y1}M Year 1`,
      detail: `${projection.paybackMonths}-month store capex payback at $${avgTicket} AOV`,
    },
    {
      kicker: 'Unit Economics · 02',
      headline: `$${projection.grossProfit}M gross profit at 68% blended margin`,
      detail: 'Direct flagship & selective wholesale distribution mix',
    },
    {
      kicker: '3-Year Trajectory · 03',
      headline: `Run-rate reaches $${projection.y3}M by Year 3`,
      detail: 'Self-funded store rollout after month 14',
    },
  ];

  const toggleTodo = (idx: number) => {
    setChecklist((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <motion.div
      initial={{ opacity: 0.96, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-[28px] p-4 sm:p-7 md:p-10 bg-stage-glow shadow-spatial dark:shadow-spatial-dark overflow-hidden"
    >
      {/* Subtle Demonstration Tag in Corner */}
      <div className="flex items-center justify-between mb-4 px-1 text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
        <span className="font-medium">Meridian Botanics · Nordic Rollout</span>
        <Link
          href="/workspace"
          className="inline-flex items-center gap-1 hover:text-ink-primary dark:hover:text-ink-dark transition-colors font-medium"
        >
          <span>Try live in workspace</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Main Floating App Window — clean frame, zero fake browser dots */}
      <div className="rounded-[20px] bg-surface-white/95 dark:bg-surface-dark/95 backdrop-blur-xl shadow-float border border-hairline-light dark:border-hairline-dark overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Spatial Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-canvas-light/80 dark:bg-canvas-dark/70 bg-spatial-grid p-5 sm:p-7 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-hairline-light dark:border-hairline-dark">
          {/* Top Row: Quiet Workspace Rail Whisper + Free-Floating Objects */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            {/* Compact Interactive Assumption Control Strip */}
            <div className="sm:col-span-7 space-y-4">
              <div className="bg-surface-white dark:bg-surface-dark-elevated rounded-2xl p-4 shadow-card border border-hairline-light dark:border-hairline-dark">
                <div className="flex items-center justify-between text-[11px] text-ink-secondary dark:text-ink-secondary-dark mb-3">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary dark:text-ink-dark">
                    <SlidersHorizontal className="w-3 h-3 text-brand-clay" />
                    Rollout drivers
                  </span>
                  <span className="font-tabular">Live model</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-ink-secondary dark:text-ink-secondary-dark">Retail doors</span>
                      <span className="font-semibold text-ink-primary dark:text-ink-dark font-tabular">{stores} stores</span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={24}
                      value={stores}
                      onChange={(e) => setStores(Number(e.target.value))}
                      aria-label="Retail doors"
                      className="w-full lumine-slider"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-ink-secondary dark:text-ink-secondary-dark">Avg basket size</span>
                      <span className="font-semibold text-ink-primary dark:text-ink-dark font-tabular">${avgTicket}</span>
                    </div>
                    <input
                      type="range"
                      min={64}
                      max={140}
                      step={2}
                      value={avgTicket}
                      onChange={(e) => setAvgTicket(Number(e.target.value))}
                      aria-label="Average basket size"
                      className="w-full lumine-slider"
                    />
                  </div>
                </div>
              </div>

              {/* Clean Unboxed Spline Curve directly on spatial dot grid */}
              <div className="px-1 pt-1">
                <div className="flex items-baseline justify-between mb-1">
                  <div>
                    <div className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
                      Projected 3-year revenue
                    </div>
                    <div className="text-2xl font-display font-semibold tracking-tight text-ink-primary dark:text-ink-dark font-tabular">
                      ${projection.y3}M
                    </div>
                  </div>
                  <div className="text-right text-[11px] font-tabular">
                    <span className="text-brand-forest font-medium">${projection.y1}M Year 1</span>
                    <div className="text-ink-muted">{projection.paybackMonths} mo payback</div>
                  </div>
                </div>

                <svg viewBox="0 0 260 96" className="w-full h-24 overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="heroCurveFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C2592B" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#C2592B" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line x1="12" y1="74" x2="248" y2="74" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
                  <path
                    d={`${chartPath.d} L 248 74 L 12 74 Z`}
                    fill="url(#heroCurveFill)"
                  />
                  <motion.path
                    d={chartPath.d}
                    fill="none"
                    stroke="#C2592B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ opacity: 1, d: chartPath.d }}
                    animate={{ opacity: 1, d: chartPath.d }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <circle cx="96" cy={chartPath.startY} r="3" fill="#C2592B" />
                  <circle cx="178" cy={chartPath.midY} r="3" fill="#C2592B" />
                  <circle cx="248" cy={chartPath.endY} r="4" fill="#121315" className="dark:fill-white" />
                  <text x="12" y="90" fontSize="9.5" fill="currentColor" opacity="0.45">Launch</text>
                  <text x="90" y="90" fontSize="9.5" fill="currentColor" opacity="0.55">Y1</text>
                  <text x="172" y="90" fontSize="9.5" fill="currentColor" opacity="0.55">Y2</text>
                  <text x="238" y="90" fontSize="9.5" fill="currentColor" opacity="0.75">Y3</text>
                </svg>
              </div>
            </div>

            {/* Right Stack Inside Canvas: Varied Silhouettes (Dark Checklist Pill + File Pills + Swatch Slide) */}
            <div className="sm:col-span-5 space-y-3">
              {/* Contrasting Dark Tactile Checklist Object */}
              <div className="rounded-2xl bg-[#1C1D20] text-[#F4F4F2] p-4 shadow-float -rotate-[1deg] sm:translate-y-1">
                <div className="text-[11px] font-medium text-[#A1A5AC] mb-2.5">Launch milestones</div>
                <div className="space-y-2 text-[11.5px]">
                  {[
                    'Lock Copenhagen flagship lease',
                    'Approve 68% wholesale margin',
                    'Finalize board deck figures',
                  ].map((item, idx) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleTodo(idx)}
                      className="w-full flex items-center gap-2 text-left hover:opacity-90 transition-opacity"
                    >
                      {checklist[idx] ? (
                        <span className="w-3.5 h-3.5 rounded-full bg-white text-[#121315] inline-flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-[#6F737B] shrink-0" />
                      )}
                      <span className={checklist[idx] ? 'line-through text-[#8D9199]' : 'text-[#F4F4F2]'}>
                        {item}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Slim Document & Workbook Pills (Different physical weight than checklist) */}
              <div className="space-y-2 pt-1">
                <div className="inline-flex w-full items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-white dark:bg-surface-dark-elevated shadow-card border border-hairline-light dark:border-hairline-dark text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-ink-primary dark:text-ink-dark truncate">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-brand-forest shrink-0" />
                    <span className="truncate">Nordic Rollout Model</span>
                  </span>
                  <span className="text-[10px] text-ink-muted shrink-0">.xlsx</span>
                </div>

                <div className="inline-flex w-full items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-white dark:bg-surface-dark-elevated shadow-card border border-hairline-light dark:border-hairline-dark text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-ink-primary dark:text-ink-dark truncate">
                    <FileText className="w-3.5 h-3.5 text-brand-clay shrink-0" />
                    <span className="truncate">Nordic Market Brief</span>
                  </span>
                  <span className="text-[10px] text-ink-muted shrink-0">.pdf</span>
                </div>
              </div>

              {/* Crisp Rotating 16:9 Slide Object */}
              <div className="rounded-xl bg-[#273832] text-white p-4 shadow-card rotate-[0.75deg] transition-colors">
                <div className="flex items-center justify-between text-[10px] text-white/65 mb-2">
                  <span>{deckSlides[activeSlide].kicker}</span>
                  <div className="flex gap-1">
                    {deckSlides.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Slide ${i + 1}`}
                        onClick={() => setActiveSlide(i)}
                        className={`h-1 rounded-full transition-all ${
                          activeSlide === i ? 'w-4 bg-white' : 'w-1.5 bg-white/35'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-xs font-medium leading-snug">
                  {deckSlides[activeSlide].headline}
                </div>
                <div className="text-[10.5px] text-white/75 mt-1 leading-snug">
                  {deckSlides[activeSlide].detail}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Open Editorial Document Sheet (5 cols) — Clean Paper Surface */}
        <div className="lg:col-span-5 bg-surface-white dark:bg-surface-dark p-6 sm:p-8 flex flex-col justify-between text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] text-ink-muted pb-3 border-b border-hairline-light dark:border-hairline-dark">
              <span>Executive Brief</span>
              <span>Synced with model</span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-ink-primary dark:text-ink-dark">
              Nordic Retail Expansion
            </h3>

            <p className="text-[13px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Opening{' '}
              <span className="px-1.5 py-0.5 rounded bg-brand-clay-soft text-brand-clay font-medium font-tabular">
                {stores} retail doors
              </span>{' '}
              across Copenhagen, Stockholm, and Oslo establishes Meridian Botanics without diluting wholesale partners.
            </p>

            <div className="space-y-2 text-[12.5px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              <div className="font-semibold text-ink-primary dark:text-ink-dark text-xs pt-1">
                Financial outlook
              </div>
              <p>
                At a{' '}
                <span className="font-medium text-ink-primary dark:text-ink-dark font-tabular">
                  ${avgTicket} average order value
                </span>
                , Year 1 revenue reaches{' '}
                <span className="px-1.5 py-0.5 rounded bg-brand-forest-soft text-brand-forest font-semibold font-tabular">
                  ${projection.y1}M
                </span>{' '}
                and pays back store build-out capital in {projection.paybackMonths} months.
              </p>
              <ul className="space-y-1.5 pt-1 pl-4 list-disc marker:text-ink-subtle">
                <li>Blended gross margin holds at 68% across retail and online</li>
                <li>Year 2 trajectory expands to ${projection.y2}M run-rate</li>
                <li>Board deck & Excel workbook export cleanly on demand</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between text-[11px] text-ink-muted">
            <span>Demo scenario</span>
            <Link
              href={`/workspace?prompt=${encodeURIComponent(
                `Build an expansion financial model and board brief for ${stores} retail stores with $${avgTicket} average order value.`
              )}`}
              className="text-ink-primary dark:text-ink-dark font-medium hover:underline underline-offset-4"
            >
              Launch this plan →
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
