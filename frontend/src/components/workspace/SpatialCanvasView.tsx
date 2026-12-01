'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  SlidersHorizontal,
  Table,
  Presentation,
  Download,
  RefreshCw,
  ChevronRight,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { api } from '../../lib/api';

interface SpatialCanvasViewProps {
  industryId: string;
  onOpenStudio?: (tabId: string) => void;
  onSendToConversation?: (prompt: string) => void;
}

export const SpatialCanvasView: React.FC<SpatialCanvasViewProps> = ({
  industryId,
  onOpenStudio,
  onSendToConversation,
}) => {
  const [salesReps, setSalesReps] = useState<number>(14);
  const [quotaPerRep, setQuotaPerRep] = useState<number>(750000);
  const [churnRate, setChurnRate] = useState<number>(4.5);
  const [tierMultiplier, setTierMultiplier] = useState<number>(1.2);
  const [customGoal, setCustomGoal] = useState<string>(
    'Scale enterprise ARR past $20M while maintaining >80% gross margin and sub-12mo CAC payback.'
  );

  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const calculations = useMemo(() => {
    const grossNew = salesReps * quotaPerRep * tierMultiplier;
    const netArrY1 = grossNew * (1 - churnRate / 100);
    const netArrY2 = netArrY1 * 1.62 * (1 - (churnRate * 0.9) / 100);
    const netArrY3 = netArrY2 * 1.54 * (1 - (churnRate * 0.8) / 100);

    const cacPaybackMonths = Math.max(7, Math.round(14 - salesReps * 0.2 + churnRate * 0.5));
    const ruleOf40Score = Math.round(((netArrY2 - netArrY1) / netArrY1) * 100 + 24 - churnRate);

    return {
      grossNew,
      netArrY1,
      netArrY2,
      netArrY3,
      cacPaybackMonths,
      ruleOf40Score,
    };
  }, [salesReps, quotaPerRep, churnRate, tierMultiplier]);

  const formatCurrency = (val: number) => {
    if (val >= 1000000) {
      return `$${(val / 1000000).toFixed(2)}M`;
    }
    return `$${Math.round(val / 1000)}k`;
  };

  const triggerFileDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleExportModel = async (format: 'xlsx' | 'pptx' | 'docx') => {
    setIsExporting(format);
    setExportNotice(null);
    try {
      if (format === 'xlsx') {
        const payload = {
          title: `Lumine Enterprise Model - ${salesReps} Reps Scenario`,
          sheets: [
            {
              sheet_name: 'ARR Projections',
              headers: ['Metric', 'Base Assumptions', 'Year 1', 'Year 2', 'Year 3'],
              rows: [
                ['Sales Rep Headcount', salesReps, salesReps, Math.round(salesReps * 1.4), Math.round(salesReps * 1.8)],
                ['Quota Per Rep ($)', quotaPerRep, quotaPerRep, quotaPerRep, quotaPerRep],
                ['Annual Logo Churn (%)', `${churnRate}%`, `${churnRate}%`, `${(churnRate * 0.9).toFixed(1)}%`, `${(churnRate * 0.8).toFixed(1)}%`],
                ['Net New ARR ($)', calculations.grossNew, Math.round(calculations.netArrY1), Math.round(calculations.netArrY2), Math.round(calculations.netArrY3)],
                ['CAC Payback (Months)', calculations.cacPaybackMonths, calculations.cacPaybackMonths, calculations.cacPaybackMonths - 1, calculations.cacPaybackMonths - 2],
              ],
            },
          ],
        };
        const res = await api.post<any>('/api/v1/export/xlsx', payload);
        if (res.download_url) {
          triggerFileDownload(res.download_url, `Lumine_Spatial_Model_${salesReps}Reps.xlsx`);
          setExportNotice('Exported Excel model (.xlsx)');
        }
      } else if (format === 'pptx') {
        const payload = {
          topic: 'Executive Revenue & Capacity Plan',
          deck_type: 'executive_strategy',
          slides: [
            {
              slide_number: 1,
              title: 'Executive Revenue & Capacity Plan',
              subtitle: `Spatial Canvas Simulation: ${salesReps} Reps at ${formatCurrency(quotaPerRep)} Quota`,
              bullet_points: [
                `Year 1 Net New ARR Target: ${formatCurrency(calculations.netArrY1)}`,
                `Projected Year 3 Scale ARR: ${formatCurrency(calculations.netArrY3)}`,
                `Target CAC Payback Efficiency: ${calculations.cacPaybackMonths} Months`,
                `Rule of 40 Composite Score: ${calculations.ruleOf40Score}%`,
              ],
            },
            {
              slide_number: 2,
              title: 'Strategic Objective & Operational Mandate',
              subtitle: `Industry Domain Focus: ${industryId.toUpperCase()}`,
              bullet_points: [
                customGoal,
                `Logo Churn Cap Target: ${churnRate}% annually`,
                `Pricing Tier Structure Multiplier: ${tierMultiplier}x blended tier expansion`,
              ],
            },
          ],
        };
        const res = await api.post<any>('/api/v1/export/pptx', payload);
        if (res.download_url) {
          triggerFileDownload(res.download_url, `Lumine_Spatial_Deck_${salesReps}Reps.pptx`);
          setExportNotice('Exported PowerPoint deck (.pptx)');
        }
      }
    } catch (err: any) {
      console.error('Export failed', err);
      setExportNotice(err?.message || 'Export generation failed. Please try again.');
    } finally {
      setIsExporting(null);
    }
  };

  // Smooth SVG curve coordinates mapped to live calculations
  const trajectory = useMemo(() => {
    const ceiling = Math.max(25000000, calculations.netArrY3 * 1.15);
    const scaleY = (v: number) => Math.max(12, 108 - (v / ceiling) * 92);
    const y0 = 104;
    const y1 = scaleY(calculations.netArrY1);
    const y2 = scaleY(calculations.netArrY2);
    const y3 = scaleY(calculations.netArrY3);
    return {
      d: `M 24 ${y0} C 82 ${y0}, 100 ${y1}, 150 ${y1} S 225 ${y2}, 280 ${y2} S 360 ${y3}, 420 ${y3}`,
      y1,
      y2,
      y3,
    };
  }, [calculations]);

  return (
    <div className="flex-1 bg-canvas-light dark:bg-canvas-dark bg-spatial-grid overflow-y-auto p-5 sm:p-8 lg:p-10">
      <div className="max-w-[1180px] mx-auto space-y-8">
        {/* Open-Canvas Header (No boxed chrome) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline-light dark:border-hairline-dark">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-ink-primary dark:text-ink-dark">
              Scenario modeling
            </h2>
            <p className="text-xs sm:text-[13px] text-ink-secondary dark:text-ink-secondary-dark mt-1">
              Adjust drivers on the left—projections and exportable deliverables recalculate automatically.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {exportNotice && (
              <span className="text-xs text-brand-forest inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {exportNotice}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSalesReps(14);
                setQuotaPerRep(750000);
                setChurnRate(4.5);
                setTierMultiplier(1.2);
              }}
              className="px-3.5 py-1.5 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark text-xs font-medium text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset baseline</span>
            </button>
          </div>
        </div>

        {/* Heterogeneous Spatial Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column (5 cols): Editorial Note + Drivers Panel */}
          <div className="lg:col-span-5 space-y-6">
            {/* Editorial Objective Sheet (Paper note aesthetic) */}
            <div className="p-5 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark border-l-2 border-l-brand-clay shadow-card space-y-3">
              <div className="flex items-center justify-between text-[11px] text-ink-muted">
                <span className="font-medium text-ink-primary dark:text-ink-dark">Strategic objective</span>
                <span>Mandate</span>
              </div>

              <textarea
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                rows={2}
                className="w-full text-[13px] leading-relaxed p-0 bg-transparent text-ink-primary dark:text-ink-dark focus:outline-none resize-none"
                placeholder="Define strategic objective..."
              />

              {onSendToConversation && (
                <div className="pt-2 border-t border-hairline-light dark:border-hairline-dark">
                  <button
                    type="button"
                    onClick={() =>
                      onSendToConversation(
                        `Analyze this strategic objective: ${customGoal} with ${salesReps} sales reps at ${formatCurrency(quotaPerRep)} quota.`
                      )
                    }
                    className="text-xs font-medium text-brand-clay hover:underline underline-offset-4 inline-flex items-center gap-1"
                  >
                    <span>Send to reasoning engine</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Clean Assumptions Panel */}
            <div className="p-5 sm:p-6 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary dark:text-ink-dark">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-clay" />
                  Model drivers
                </span>
                <span className="text-[11px] text-ink-muted">Plain-language rules</span>
              </div>

              <div className="px-3.5 py-2.5 rounded-xl bg-canvas-light-subtle dark:bg-canvas-dark text-[11.5px] font-tabular text-ink-secondary dark:text-ink-secondary-dark">
                Net ARR = (Reps × Quota × Tier) × (1 − Churn)
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-ink-secondary dark:text-ink-secondary-dark">Sales rep headcount</span>
                    <span className="font-semibold text-ink-primary dark:text-ink-dark font-tabular">{salesReps} reps</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={45}
                    value={salesReps}
                    onChange={(e) => setSalesReps(Number(e.target.value))}
                    className="w-full lumine-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-ink-secondary dark:text-ink-secondary-dark">Annual quota per rep</span>
                    <span className="font-semibold text-ink-primary dark:text-ink-dark font-tabular">{formatCurrency(quotaPerRep)}</span>
                  </div>
                  <input
                    type="range"
                    min={400000}
                    max={1200000}
                    step={50000}
                    value={quotaPerRep}
                    onChange={(e) => setQuotaPerRep(Number(e.target.value))}
                    className="w-full lumine-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-ink-secondary dark:text-ink-secondary-dark">Annual logo churn</span>
                    <span className="font-semibold text-brand-forest font-tabular">{churnRate.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1.5}
                    max={9.0}
                    step={0.5}
                    value={churnRate}
                    onChange={(e) => setChurnRate(Number(e.target.value))}
                    className="w-full lumine-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-ink-secondary dark:text-ink-secondary-dark">Pricing tier multiplier</span>
                    <span className="font-semibold text-ink-primary dark:text-ink-dark font-tabular">{tierMultiplier.toFixed(1)}×</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[1.0, 1.2, 1.5].map((mult) => {
                      const active = tierMultiplier === mult;
                      return (
                        <button
                          key={mult}
                          type="button"
                          onClick={() => setTierMultiplier(mult)}
                          className={`py-1.5 text-xs rounded-full font-tabular transition-colors ${
                            active
                              ? 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary font-medium'
                              : 'bg-canvas-light-subtle dark:bg-canvas-dark text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark'
                          }`}
                        >
                          {mult === 1.0 ? '1.0× Core' : mult === 1.2 ? '1.2× Pro' : '1.5× Ent'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (7 cols): Unboxed Trajectory Canvas + Slim Deliverable Exports */}
          <div className="lg:col-span-7 space-y-6">
            {/* Trajectory Projection Canvas */}
            <div className="p-6 sm:p-7 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-6">
              <div className="grid grid-cols-3 gap-4 pb-5 border-b border-hairline-light dark:border-hairline-dark">
                <div>
                  <div className="text-[11px] text-ink-muted">Year 1 Net ARR</div>
                  <div className="text-xl sm:text-2xl font-display font-semibold text-ink-primary dark:text-ink-dark font-tabular mt-1">
                    {formatCurrency(calculations.netArrY1)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-ink-muted">CAC Payback</div>
                  <div className="text-xl sm:text-2xl font-display font-semibold text-brand-forest font-tabular mt-1">
                    {calculations.cacPaybackMonths} mo
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-ink-muted">Rule of 40</div>
                  <div className="text-xl sm:text-2xl font-display font-semibold text-brand-clay font-tabular mt-1">
                    {calculations.ruleOf40Score}%
                  </div>
                </div>
              </div>

              {/* Clean Architectural SVG Trajectory Curve */}
              <div>
                <div className="flex items-center justify-between text-xs text-ink-secondary dark:text-ink-secondary-dark mb-2">
                  <span>Three-year net revenue path</span>
                  <span className="font-semibold text-ink-primary dark:text-ink-dark font-tabular">
                    Y3 exit {formatCurrency(calculations.netArrY3)}
                  </span>
                </div>

                <svg viewBox="0 0 444 134" className="w-full h-36 overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="workspaceCurveFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C2592B" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#C2592B" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line x1="20" y1="110" x2="424" y2="110" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
                  <path d={`${trajectory.d} L 420 110 L 24 110 Z`} fill="url(#workspaceCurveFill)" />
                  <motion.path
                    d={trajectory.d}
                    fill="none"
                    stroke="#C2592B"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    initial={{ opacity: 1, d: trajectory.d }}
                    animate={{ opacity: 1, d: trajectory.d }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <circle cx="150" cy={trajectory.y1} r="3.5" fill="#C2592B" />
                  <circle cx="280" cy={trajectory.y2} r="3.5" fill="#C2592B" />
                  <circle cx="420" cy={trajectory.y3} r="4.5" fill="#121315" className="dark:fill-white" />

                  <text x="150" y={Math.max(12, trajectory.y1 - 10)} textAnchor="middle" fontSize="10.5" fill="currentColor" className="font-tabular opacity-75">
                    {formatCurrency(calculations.netArrY1)}
                  </text>
                  <text x="280" y={Math.max(12, trajectory.y2 - 10)} textAnchor="middle" fontSize="10.5" fill="currentColor" className="font-tabular opacity-75">
                    {formatCurrency(calculations.netArrY2)}
                  </text>
                  <text x="420" y={Math.max(12, trajectory.y3 - 10)} textAnchor="end" fontSize="10.5" fill="currentColor" fontWeight="600" className="font-tabular">
                    {formatCurrency(calculations.netArrY3)}
                  </text>

                  <text x="24" y="128" fontSize="10" fill="currentColor" opacity="0.5">Start</text>
                  <text x="144" y="128" fontSize="10" fill="currentColor" opacity="0.65">Year 1</text>
                  <text x="274" y="128" fontSize="10" fill="currentColor" opacity="0.65">Year 2</text>
                  <text x="404" y="128" fontSize="10" fill="currentColor" opacity="0.85">Year 3</text>
                </svg>
              </div>
            </div>

            {/* Slim Linked Deliverable Export Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-brand-forest-soft text-brand-forest shrink-0">
                    <Table className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">
                      Financial Model (.xlsx)
                    </h3>
                    <p className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark mt-0.5 leading-relaxed">
                      Multi-tab workbook synced to current drivers.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportModel('xlsx')}
                  disabled={isExporting !== null}
                  className="w-full py-2 px-3 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium btn-tactile inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'xlsx' ? 'Exporting...' : 'Export .xlsx'}</span>
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-brand-clay-soft text-brand-clay shrink-0">
                    <Presentation className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">
                      Executive Deck (.pptx)
                    </h3>
                    <p className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark mt-0.5 leading-relaxed">
                      16:9 slide presentation with updated trajectory metrics.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportModel('pptx')}
                  disabled={isExporting !== null}
                  className="w-full py-2 px-3 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong text-ink-primary dark:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'pptx' ? 'Exporting...' : 'Export .pptx'}</span>
                </button>
              </div>
            </div>

            {onOpenStudio && (
              <div className="flex items-center justify-between px-1 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                <span>Need granular cell-by-cell or document editing?</span>
                <button
                  type="button"
                  onClick={() => onOpenStudio('sheets')}
                  className="font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay inline-flex items-center gap-1 transition-colors"
                >
                  <span>Open Spreadsheet Studio</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
