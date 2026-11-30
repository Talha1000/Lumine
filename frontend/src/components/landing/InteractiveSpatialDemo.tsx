'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  TrendingUp,
  FileText,
  Sliders,
  ArrowRight,
  Layers,
  Database,
  ExternalLink,
  Presentation,
  CheckCircle2,
  Table
} from 'lucide-react';

export const InteractiveSpatialDemo: React.FC = () => {
  // Interactive Scenario Levers (What-If Controls)
  const [salesReps, setSalesReps] = useState(14);
  const [quotaPerRep, setQuotaPerRep] = useState(650); // in thousands
  const [churnRate, setChurnRate] = useState(4.5); // percentage
  const [pricingTier, setPricingTier] = useState<'Standard' | 'Enterprise'>('Enterprise');

  // Dynamic Calculated Metrics
  const calculatedMetrics = useMemo(() => {
    const grossBookings = salesReps * quotaPerRep * 1000;
    const tierMultiplier = pricingTier === 'Enterprise' ? 1.25 : 1.0;
    const adjustedBookings = grossBookings * tierMultiplier;
    const netArr = adjustedBookings * (1 - churnRate / 100);
    const growthRate = Math.round((netArr / 4500000 - 1) * 100);
    const runwayMonths = Math.min(36, Math.max(12, Math.round(18 + (netArr / 1000000) * 1.4)));

    // Multi-year trajectory projection
    const y1 = Math.round(netArr / 1000000);
    const y2 = Math.round((netArr * 1.55) / 1000000);
    const y3 = Math.round((netArr * 2.3) / 1000000);

    return {
      grossBookings,
      netArr,
      growthRate,
      runwayMonths,
      trajectory: [y1, y2, y3],
    };
  }, [salesReps, quotaPerRep, churnRate, pricingTier]);

  return (
    <div className="w-full rounded-3xl bg-surface-light dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-spatial overflow-hidden text-left transition-all">
      {/* Top Workspace Stage Chrome */}
      <div className="h-11 px-4 border-b border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle dark:bg-canvas-dark-subtle flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
          </div>
          <span className="text-hairline-light-strong dark:text-hairline-dark-strong mx-1.5">|</span>
          <span className="font-mono text-[11px] text-ink-secondary-light dark:text-ink-secondary-dark flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-brand-clay" />
            <span>workspace / series-a-expansion-model.lumine</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Connected Model
          </span>
          <Link
            href="/workspace"
            className="text-[11px] text-ink-secondary-light dark:text-ink-secondary-dark hover:text-ink-primary-light dark:hover:text-ink-primary-dark font-medium transition-colors flex items-center gap-1"
          >
            <span>Open in App</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Main Spatial Stage Canvas */}
      <div className="p-5 sm:p-7 bg-spatial-grid bg-canvas-light/50 dark:bg-canvas-dark/50">
        
        {/* Natural Language Prompt & Context Bar */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-900 border border-hairline-light-strong dark:border-hairline-dark-strong shadow-card mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-brand-clay" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark">
                Natural-Language Business Directive
              </div>
              <p className="text-xs sm:text-sm font-medium text-ink-primary-light dark:text-ink-primary-dark truncate">
                &ldquo;Construct a Series A ARR projection with interactive hiring capacity & quota scenarios.&rdquo;
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-lg text-[10px] font-mono bg-neutral-100 dark:bg-neutral-800 text-ink-secondary-light dark:text-ink-secondary-dark border border-hairline-light dark:border-hairline-dark">
              Grounded: SEC EDGAR & Bessemer BVP
            </span>
          </div>
        </div>

        {/* Spatial Connected Objects Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Object A: Interactive What-If Scenario Levers (5 Cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-neutral-900 border border-hairline-light-strong dark:border-hairline-dark-strong p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-hairline-light dark:border-hairline-dark pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-brand-clay" />
                <h4 className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark uppercase tracking-wider">
                  Scenario Assumptions
                </h4>
              </div>
              <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark">
                Dynamic Formula Levers
              </span>
            </div>

            {/* Natural Formula Definition */}
            <div className="p-2.5 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-xs space-y-1">
              <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark block">
                EXECUTIVE LOGIC:
              </span>
              <div className="font-mono text-[11px] text-ink-primary-light dark:text-ink-primary-dark">
                <span className="text-brand-clay font-semibold">Net_ARR</span> = (Reps × Quota × Tier_Mult) × (1 - Churn)
              </div>
            </div>

            {/* Slider 1: Sales Reps */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary-light dark:text-ink-secondary-dark font-medium">
                  Sales Headcount (AEs)
                </span>
                <span className="font-mono font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                  {salesReps} Reps
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={40}
                value={salesReps}
                onChange={(e) => setSalesReps(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono">
                <span>6 Seed Reps</span>
                <span>40 Expansion Reps</span>
              </div>
            </div>

            {/* Slider 2: Quota per Rep */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary-light dark:text-ink-secondary-dark font-medium">
                  Annual Quota Attainment
                </span>
                <span className="font-mono font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                  ${quotaPerRep}k / yr
                </span>
              </div>
              <input
                type="range"
                min={400}
                max={1100}
                step={25}
                value={quotaPerRep}
                onChange={(e) => setQuotaPerRep(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono">
                <span>$400k (Base)</span>
                <span>$1,100k (Top Decile)</span>
              </div>
            </div>

            {/* Slider 3: Net Churn */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-ink-secondary-light dark:text-ink-secondary-dark font-medium">
                  Annual Logo Churn Rate
                </span>
                <span className="font-mono font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                  {churnRate}%
                </span>
              </div>
              <input
                type="range"
                min={2.0}
                max={9.0}
                step={0.5}
                value={churnRate}
                onChange={(e) => setChurnRate(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono">
                <span>2.0% (Enterprise Stickiness)</span>
                <span>9.0% (SMB Drift)</span>
              </div>
            </div>

            {/* Tier Selector */}
            <div className="pt-2 flex items-center justify-between text-xs">
              <span className="text-ink-secondary-light dark:text-ink-secondary-dark font-medium">
                Contract Packaging:
              </span>
              <div className="inline-flex rounded-lg border border-hairline-light dark:border-hairline-dark p-0.5 bg-canvas-light dark:bg-canvas-dark">
                {(['Standard', 'Enterprise'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setPricingTier(tier)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${
                      pricingTier === tier
                        ? 'bg-white dark:bg-neutral-800 text-ink-primary-light dark:text-ink-primary-dark shadow-subtle'
                        : 'text-ink-secondary-light dark:text-ink-secondary-dark hover:text-ink-primary-light'
                    }`}
                  >
                    {tier} (+{tier === 'Enterprise' ? '25%' : '0%'})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Object B: Live Financial Projection & Dynamic Chart (4 Cols) */}
          <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-neutral-900 border border-hairline-light-strong dark:border-hairline-dark-strong p-5 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-hairline-light dark:border-hairline-dark pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h4 className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark uppercase tracking-wider">
                    Model Output
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                  +{calculatedMetrics.growthRate}% YoY
                </span>
              </div>

              {/* Metric Callouts */}
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-canvas-light/60 dark:bg-canvas-dark/60 border border-hairline-light dark:border-hairline-dark">
                  <span className="text-[10px] font-mono uppercase text-ink-muted-light dark:text-ink-muted-dark block">
                    PROJECTED END-OF-YEAR NET ARR
                  </span>
                  <div className="text-2xl sm:text-3xl font-semibold text-ink-primary-light dark:text-ink-primary-dark font-sans tracking-tight mt-0.5">
                    ${(calculatedMetrics.netArr / 1000000).toFixed(2)}M
                  </div>
                  <span className="text-[10px] text-ink-secondary-light dark:text-ink-secondary-dark mt-1 block">
                    Derived from {salesReps} quotas at ${quotaPerRep}k target attainment
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl border border-hairline-light dark:border-hairline-dark bg-white dark:bg-neutral-950">
                    <span className="text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono block">
                      GROSS BOOKINGS
                    </span>
                    <span className="text-sm font-semibold text-ink-primary-light dark:text-ink-primary-dark font-mono">
                      ${(calculatedMetrics.grossBookings / 1000000).toFixed(2)}M
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl border border-hairline-light dark:border-hairline-dark bg-white dark:bg-neutral-950">
                    <span className="text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono block">
                      EST. RUNWAY
                    </span>
                    <span className="text-sm font-semibold text-ink-primary-light dark:text-ink-primary-dark font-mono">
                      {calculatedMetrics.runwayMonths} Months
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Multi-Year Trajectory Visualizer */}
            <div className="mt-5 pt-4 border-t border-hairline-light dark:border-hairline-dark">
              <div className="flex justify-between items-center text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark mb-2">
                <span>3-YEAR SCENARIO PROJECTION</span>
                <span>$M ARR</span>
              </div>
              <div className="space-y-2">
                {[
                  { year: 'Year 1 (2026)', val: calculatedMetrics.trajectory[0], max: 35 },
                  { year: 'Year 2 (2027)', val: calculatedMetrics.trajectory[1], max: 35 },
                  { year: 'Year 3 (2028)', val: calculatedMetrics.trajectory[2], max: 35 },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-ink-secondary-light dark:text-ink-secondary-dark">{item.year}</span>
                      <span className="font-semibold text-ink-primary-light dark:text-ink-primary-dark">${item.val}M</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-neutral-900 dark:bg-white transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(8, (item.val / item.max) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Object C: Linked Executive Board Deliverable (3 Cols) */}
          <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-neutral-900 border border-hairline-light-strong dark:border-hairline-dark-strong p-5 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-hairline-light dark:border-hairline-dark pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <Presentation className="w-4 h-4 text-brand-ochre" />
                  <h4 className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark uppercase tracking-wider">
                    Linked Deliverable
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-brand-ochre font-medium">
                  .pptx + .docx
                </span>
              </div>

              {/* Simulated Linked Deck Preview */}
              <div className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark space-y-2 mb-3">
                <div className="flex items-center justify-between text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono">
                  <span>SLIDE 4 OF 12</span>
                  <span>CONFIDENTIAL</span>
                </div>
                <h5 className="text-xs font-semibold text-ink-primary-light dark:text-ink-primary-dark leading-snug">
                  Series A GTM Capacity & Unit Economics
                </h5>
                <p className="text-[11px] text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
                  Targeting ${(calculatedMetrics.netArr / 1000000).toFixed(1)}M Net ARR supported by {salesReps} dedicated quota-carrying reps with {churnRate}% annualized churn.
                </p>
                <div className="pt-1 flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Real-time formula binding</span>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-ink-secondary-light dark:text-ink-secondary-dark">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Executive Memo (Word .docx)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Pro-Forma Model (Excel .xlsx)</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-4 pt-3 border-t border-hairline-light dark:border-hairline-dark">
              <Link
                href="/workspace?prompt=Build%20Series%20A%20Capacity%20Model"
                className="w-full py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Edit Model in Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Spatial Footnote */}
      <div className="px-5 py-3 bg-canvas-light-subtle dark:bg-canvas-dark-subtle border-t border-hairline-light dark:border-hairline-dark flex flex-wrap items-center justify-between text-xs text-ink-muted-light dark:text-ink-muted-dark">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase font-semibold text-ink-secondary-light dark:text-ink-secondary-dark">
            SPATIAL RELATIONSHIPS:
          </span>
          <span className="text-[11px]">
            Adjusting assumption sliders recalculates formulas, re-renders the trajectory chart, and updates the deck deliverable simultaneously.
          </span>
        </div>
        <span className="text-[11px] font-mono text-brand-clay font-medium hidden sm:inline">
          Illustrative interactive sandbox
        </span>
      </div>
    </div>
  );
};
