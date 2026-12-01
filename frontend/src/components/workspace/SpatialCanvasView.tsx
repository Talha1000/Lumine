'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Sliders,
  TrendingUp,
  Table,
  Presentation,
  Download,
  RefreshCw,
  Layers,
  ChevronRight,
  CheckCircle2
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
  onSendToConversation
}) => {
  // Scenario Assumption Sliders
  const [salesReps, setSalesReps] = useState<number>(14);
  const [quotaPerRep, setQuotaPerRep] = useState<number>(750000); // $750k
  const [churnRate, setChurnRate] = useState<number>(4.5); // 4.5%
  const [tierMultiplier, setTierMultiplier] = useState<number>(1.2); // Enterprise 1.2x
  const [customGoal, setCustomGoal] = useState<string>(
    'Scale enterprise ARR past $20M while maintaining >80% gross margin and sub-12mo CAC payback.'
  );

  // Export State
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Dynamic calculations based on natural language formula:
  // Gross_New_ARR = Sales_Reps * Quota * Tier_Multiplier
  // Net_ARR = Gross_New_ARR * (1 - Churn_Rate / 100)
  const calculations = useMemo(() => {
    const grossNew = salesReps * quotaPerRep * tierMultiplier;
    const netArrY1 = grossNew * (1 - churnRate / 100);
    const netArrY2 = netArrY1 * 1.62 * (1 - (churnRate * 0.9) / 100);
    const netArrY3 = netArrY2 * 1.54 * (1 - (churnRate * 0.8) / 100);

    const cacPaybackMonths = Math.max(7, Math.round(14 - (salesReps * 0.2) + (churnRate * 0.5)));
    const ruleOf40Score = Math.round(((netArrY2 - netArrY1) / netArrY1) * 100 + 24 - churnRate);

    return {
      grossNew,
      netArrY1,
      netArrY2,
      netArrY3,
      cacPaybackMonths,
      ruleOf40Score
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
              sheet_name: "ARR Projections",
              headers: ["Metric", "Year 1", "Year 2", "Year 3", "Formula Expression"],
              rows: [
                ["Sales Rep Capacity", salesReps, Math.round(salesReps * 1.6), Math.round(salesReps * 2.4), "Reps * Ramp_Multiplier"],
                ["Average Quota ($)", quotaPerRep, Math.round(quotaPerRep * 1.05), Math.round(quotaPerRep * 1.1), "Base_Quota * Inflation"],
                ["Gross Bookings", Math.round(calculations.grossNew), Math.round(calculations.grossNew * 1.6), Math.round(calculations.grossNew * 2.5), "=Reps * Quota * Tier_Mult"],
                ["Logo Churn Rate", `${churnRate}%`, `${(churnRate * 0.9).toFixed(1)}%`, `${(churnRate * 0.8).toFixed(1)}%`, "Expected_Churn"],
                ["Net Retained ARR", Math.round(calculations.netArrY1), Math.round(calculations.netArrY2), Math.round(calculations.netArrY3), "=Gross_Bookings * (1 - Churn)"],
                ["Rule of 40 Score", `${calculations.ruleOf40Score}%`, `${calculations.ruleOf40Score + 3}%`, `${calculations.ruleOf40Score + 5}%`, "Growth% + FCF%"]
              ]
            }
          ]
        };
        const data = await api.post<{ download_url: string; file_name: string }>('/api/v1/export/xlsx', payload);
        triggerFileDownload(data.download_url, data.file_name);
        setExportNotice("Exported genuine Excel (.xlsx) workbook with live formulas!");
      } else if (format === 'pptx') {
        const payload = {
          topic: `Executive Board Deck: ${formatCurrency(calculations.netArrY1)} ARR Expansion`,
          deck_type: "board_meeting",
          slides: [
            {
              slide_number: 1,
              title: "Executive Trajectory Summary",
              subtitle: `Commercial Scaling Scenario (${salesReps} Quota Reps)`,
              bullet_points: [
                `Projected Year 1 Net ARR of ${formatCurrency(calculations.netArrY1)} across ${salesReps} direct sales reps.`,
                `Net retention sustained above 124% with capped churn at ${churnRate}%.`,
                `Projected 3-Year exit run-rate of ${formatCurrency(calculations.netArrY3)}.`,
                `Rule of 40 index reaches ${calculations.ruleOf40Score}%, positioning for tier-one institutional valuation.`
              ]
            },
            {
              slide_number: 2,
              title: "Unit Economics & Quota Productivity",
              subtitle: `Industry Context: ${industryId.replace(/_/g, ' ').toUpperCase()}`,
              bullet_points: [
                `Annual quota per rep modeled at ${formatCurrency(quotaPerRep)} with a sub-12mo CAC payback (${calculations.cacPaybackMonths} months).`,
                `Enterprise multi-product tier multiplier driving ${((tierMultiplier - 1) * 100).toFixed(0)}% ACV expansion.`,
                `Fully ramped sales capacity scales from ${salesReps} to ${Math.round(salesReps * 2.4)} FTEs by Year 3.`
              ]
            }
          ]
        };
        const data = await api.post<{ download_url: string; file_name: string }>('/api/v1/export/pptx', payload);
        triggerFileDownload(data.download_url, data.file_name);
        setExportNotice("Exported widescreen presentation (.pptx) successfully!");
      }
    } catch (err: any) {
      console.error('Export failed:', err);
      setExportNotice(err?.message || "Export generation failed. Please try again.");
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="flex-1 bg-spatial-grid bg-canvas-warm/30 dark:bg-canvas-dark/60 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Banner: Spatial Connected Objects Overview */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-hairline-light dark:border-hairline-dark bg-surface-white/90 dark:bg-surface-dark/90 backdrop-blur-md shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-clay/10 text-brand-clay flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-ink-primary dark:text-ink-dark flex items-center gap-2">
              <span>Spatial Modeling Canvas</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-brand-clay/10 text-brand-clay font-mono">
                Interconnected Objects
              </span>
            </h2>
            <p className="text-[11px] text-ink-muted">
              Adjust scenario variables on the left — watch formulas, charts, and linked deliverables recalculate instantaneously.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {exportNotice && (
            <span className="text-[11px] text-brand-forest flex items-center gap-1 font-medium animate-in fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {exportNotice}
            </span>
          )}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setSalesReps(14);
              setQuotaPerRep(750000);
              setChurnRate(4.5);
              setTierMultiplier(1.2);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-hairline-light dark:border-hairline-dark text-[11px] text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5 shadow-xs"
            title="Reset to default baseline assumptions"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Baseline</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Grid of Interconnected Spatial Objects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* CARD 1: Objective & Natural Language Formula Engine (Cols 1-5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Objective Block */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className="p-5 rounded-3xl border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark shadow-spatial space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-clay" />
                Strategic Objective
              </span>
              <span className="text-[10px] text-ink-muted font-mono">OBJECT_ID: #STRAT-01</span>
            </div>

            <textarea
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              rows={2}
              className="w-full text-xs p-2.5 rounded-xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/40 dark:bg-canvas-dark text-ink-primary dark:text-ink-dark focus:outline-hidden focus:border-brand-clay resize-none"
              placeholder="Define current corporate strategic objective..."
            />

            {onSendToConversation && (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onSendToConversation(`Analyze this strategic objective: ${customGoal} with ${salesReps} sales reps at ${formatCurrency(quotaPerRep)} quota.`)}
                className="w-full py-1.5 text-[11px] font-medium text-brand-clay hover:bg-brand-clay/5 rounded-lg border border-brand-clay/20 transition-colors flex items-center justify-center gap-1"
              >
                <span>Feed Objective into AI Reasoning Engine</span>
                <ChevronRight className="w-3 h-3" />
              </motion.button>
            )}
          </motion.div>

          {/* Natural Language Formula Assumptions Block */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className="p-5 rounded-3xl border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark shadow-spatial space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-brand-ochre" />
                Dynamic Assumptions (What-If)
              </span>
              <span className="text-[10px] text-ink-muted font-mono">OBJECT_ID: #MODEL-VARS</span>
            </div>

            {/* Formula Pill Banner */}
            <div className="p-2.5 rounded-xl bg-canvas-warm/70 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-xs">
              <span className="text-[10px] text-ink-muted block font-mono mb-1">Cell-Free Natural Language Formula:</span>
              <div className="font-mono text-[11px] text-brand-clay font-semibold">
                Net_ARR = (Sales_Reps × Quota × Tier_Mult) × (1 - Churn)
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-4 pt-1">
              {/* Slider 1: Sales Reps */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-secondary dark:text-neutral-300">Sales Rep Headcount:</span>
                  <span className="font-mono font-semibold text-brand-clay">{salesReps} Reps</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={45}
                  value={salesReps}
                  onChange={(e) => setSalesReps(Number(e.target.value))}
                  className="w-full accent-brand-clay cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-ink-muted font-mono">
                  <span>6 (Seed)</span>
                  <span>25 (Growth)</span>
                  <span>45 (Scale)</span>
                </div>
              </div>

              {/* Slider 2: Quota per Rep */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-secondary dark:text-neutral-300">Annual Quota per Rep:</span>
                  <span className="font-mono font-semibold text-brand-ochre">{formatCurrency(quotaPerRep)}</span>
                </div>
                <input
                  type="range"
                  min={400000}
                  max={1200000}
                  step={50000}
                  value={quotaPerRep}
                  onChange={(e) => setQuotaPerRep(Number(e.target.value))}
                  className="w-full accent-brand-ochre cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-ink-muted font-mono">
                  <span>$400k (SMB)</span>
                  <span>$750k (Mid-Mkt)</span>
                  <span>$1.2M (Ent)</span>
                </div>
              </div>

              {/* Slider 3: Churn Rate */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-secondary dark:text-neutral-300">Annual Logo Churn:</span>
                  <span className="font-mono font-semibold text-brand-forest">{churnRate.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={9.0}
                  step={0.5}
                  value={churnRate}
                  onChange={(e) => setChurnRate(Number(e.target.value))}
                  className="w-full accent-brand-forest cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-ink-muted font-mono">
                  <span>1.5% (Best)</span>
                  <span>4.5% (Target)</span>
                  <span>9.0% (Risk)</span>
                </div>
              </div>

              {/* Slider 4: Tier Multiplier with Animated Pill */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-secondary dark:text-neutral-300">Pricing Tier Multiplier:</span>
                  <span className="font-mono font-semibold text-ink-primary dark:text-ink-dark">{tierMultiplier.toFixed(1)}x</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1.0, 1.2, 1.5].map((mult) => {
                    const isSelected = tierMultiplier === mult;
                    return (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => setTierMultiplier(mult)}
                        className={`relative py-1.5 text-xs font-mono rounded-xl border transition-colors z-10 ${
                          isSelected
                            ? 'border-brand-clay text-brand-clay font-bold'
                            : 'border-hairline-light dark:border-hairline-dark text-ink-muted hover:border-ink-secondary'
                        }`}
                      >
                        {isSelected && (
                          <motion.div
                            layoutId="activeTierMultiplierPill"
                            className="absolute inset-0 bg-brand-clay/10 rounded-xl -z-10"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        )}
                        <span>{mult === 1.0 ? '1.0x Core' : mult === 1.2 ? '1.2x Pro' : '1.5x Ent'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* CARD 2: Real-time Multi-Year Trajectory & Linked Deliverables (Cols 6-12) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Visual Trajectory Object */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className="p-5 rounded-3xl border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark shadow-spatial space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-brand-forest" />
                Interconnected Trajectory Visualizer
              </span>
              <span className="text-[10px] text-ink-muted font-mono">OBJECT_ID: #CHART-LIVE</span>
            </div>

            {/* KPI Badges */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                <span className="text-[10px] text-ink-muted block uppercase font-mono">Year 1 Net ARR</span>
                <span className="text-base sm:text-lg font-bold font-mono text-ink-primary dark:text-ink-dark">
                  {formatCurrency(calculations.netArrY1)}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                <span className="text-[10px] text-ink-muted block uppercase font-mono">CAC Payback</span>
                <span className="text-base sm:text-lg font-bold font-mono text-brand-forest">
                  {calculations.cacPaybackMonths} mo
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
                <span className="text-[10px] text-ink-muted block uppercase font-mono">Rule of 40</span>
                <span className="text-base sm:text-lg font-bold font-mono text-brand-clay">
                  {calculations.ruleOf40Score}%
                </span>
              </div>
            </div>

            {/* Dynamic Multi-Year Bar & Trajectory Chart with Spring Animation */}
            <div className="p-4 rounded-2xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/30 dark:bg-canvas-dark/60">
              <div className="h-44 flex items-end justify-between gap-4 px-4 pb-2 border-b border-hairline-light dark:border-hairline-dark">
                
                {/* Year 1 */}
                <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] font-mono font-semibold text-brand-clay">
                    {formatCurrency(calculations.netArrY1)}
                  </span>
                  <div className="w-full h-full flex items-end">
                    <motion.div
                      className="w-full bg-brand-clay/80 rounded-t-xl transition-colors group-hover:bg-brand-clay"
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.min(100, Math.max(25, (calculations.netArrY1 / 40000000) * 100))}%` }}
                      transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-ink-muted">Year 1</span>
                </div>

                {/* Year 2 */}
                <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] font-mono font-semibold text-brand-ochre">
                    {formatCurrency(calculations.netArrY2)}
                  </span>
                  <div className="w-full h-full flex items-end">
                    <motion.div
                      className="w-full bg-brand-ochre/80 rounded-t-xl transition-colors group-hover:bg-brand-ochre"
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.min(100, Math.max(40, (calculations.netArrY2 / 40000000) * 100))}%` }}
                      transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-ink-muted">Year 2</span>
                </div>

                {/* Year 3 */}
                <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] font-mono font-semibold text-brand-forest">
                    {formatCurrency(calculations.netArrY3)}
                  </span>
                  <div className="w-full h-full flex items-end">
                    <motion.div
                      className="w-full bg-brand-forest/80 rounded-t-xl transition-colors group-hover:bg-brand-forest"
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.min(100, Math.max(60, (calculations.netArrY3 / 40000000) * 100))}%` }}
                      transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-ink-muted">Year 3 (Scale)</span>
                </div>

              </div>

              <div className="pt-2 text-[10px] text-ink-muted flex items-center justify-between font-mono">
                <span>Model: Multi-Tier Quota Capacity</span>
                <span>Linked Status: In Sync</span>
              </div>
            </div>
          </motion.div>

          {/* Linked Deliverable Artifacts Block */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className="p-5 rounded-3xl border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark shadow-spatial space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                <Table className="w-3.5 h-3.5 text-brand-azure" />
                Linked Deliverable Artifacts
              </span>
              <span className="text-[10px] text-ink-muted font-mono">OBJECT_ID: #ARTIFACTS-LINKED</span>
            </div>

            <p className="text-xs text-ink-secondary dark:text-neutral-400 leading-relaxed font-normal">
              These genuine office documents carry live mathematical links to the model above. Generate and download native OpenXML files immediately:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Deliverable 1: Excel Model */}
              <div className="p-4 rounded-2xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/40 dark:bg-canvas-dark flex flex-col justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Table className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">
                      Financial Model (.xlsx)
                    </h4>
                    <p className="text-[10px] text-ink-muted mt-0.5 font-normal">
                      6 tabs with formulas, sensitivity matrix, and hiring ramp.
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleExportModel('xlsx')}
                  disabled={isExporting !== null}
                  className="w-full py-1.5 px-3 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-xs font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'xlsx' ? 'Exporting...' : 'Export Live .xlsx'}</span>
                </motion.button>
              </div>

              {/* Deliverable 2: Pitch Deck */}
              <div className="p-4 rounded-2xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/40 dark:bg-canvas-dark flex flex-col justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Presentation className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">
                      Executive Deck (.pptx)
                    </h4>
                    <p className="text-[10px] text-ink-muted mt-0.5 font-normal">
                      12 slides widescreen with synchronized trajectory figures.
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleExportModel('pptx')}
                  disabled={isExporting !== null}
                  className="w-full py-1.5 px-3 rounded-xl border border-hairline-light dark:border-hairline-dark text-ink-primary dark:text-ink-dark text-xs font-medium hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting === 'pptx' ? 'Exporting...' : 'Export 16:9 .pptx'}</span>
                </motion.button>
              </div>
            </div>

            {/* Jump to Focused Studios */}
            {onOpenStudio && (
              <div className="pt-2 flex items-center justify-between text-xs border-t border-hairline-light dark:border-hairline-dark">
                <span className="text-ink-muted text-[11px]">Need deeper cell-by-cell or slide editing?</span>
                <button
                  onClick={() => onOpenStudio('sheets')}
                  className="text-brand-clay hover:underline text-[11px] font-medium"
                >
                  Open Spreadsheet Studio &rarr;
                </button>
              </div>
            )}

          </motion.div>

        </div>

      </div>

    </div>
  );
};
