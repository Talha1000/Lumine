'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Sparkles, ArrowRight, Table, Presentation, FileText, GitBranch, Layers } from 'lucide-react';

export interface WorkflowTemplate {
  id: string;
  title: string;
  category: 'Strategy' | 'Finance' | 'Growth' | 'Operations' | 'Governance';
  deliverableType: 'sheets' | 'decks' | 'docs' | 'diagrams';
  deliverableLabel: string;
  inputsRequired: string[];
  capabilitiesUsed: string[];
  description: string;
  defaultPrompt: string;
  targetStudio: 'launcher' | 'sheets' | 'decks' | 'docs' | 'diagrams';
}

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: 'saas-3yr-model',
    title: 'SaaS 3-Year Net ARR & Capacity Modeler',
    category: 'Finance',
    deliverableType: 'sheets',
    deliverableLabel: 'Live .xlsx Workbook',
    inputsRequired: ['Sales Rep Headcount', 'Annual Quota ($)', 'Ramp Velocity', 'Logo Churn Rate (%)'],
    capabilitiesUsed: ['Natural Language Formulas', 'Dynamic Scenario Engine', 'Excel OpenXML Exporter'],
    description: 'Dynamic three-statement SaaS revenue waterfall with cohort expansion, quota capacity tiers, and live sensitivity sliders.',
    defaultPrompt: 'Generate a comprehensive 3-year SaaS Net ARR capacity and revenue waterfall model with natural-language formulas, cohort retention curves, and hiring ramp assumptions.',
    targetStudio: 'sheets'
  },
  {
    id: 'merger-lbo-dcf',
    title: 'M&A Valuation & LBO Feasibility Model',
    category: 'Finance',
    deliverableType: 'sheets',
    deliverableLabel: 'Financial Model (.xlsx)',
    inputsRequired: ['Target TTM EBITDA', 'Entry Multiple', 'Debt Leverage Ratio', 'Exit Multiple'],
    capabilitiesUsed: ['DCF Valuation Engine', 'Debt Amortization Schedule', 'Returns Sensitivity Table'],
    description: 'Institutional-grade discounted cash flow and leveraged buyout model with debt tranches and returns sensitivity.',
    defaultPrompt: 'Build an institutional M&A valuation and LBO model for a mid-market acquisition with debt amortization, sponsor equity returns, and sensitivity matrix.',
    targetStudio: 'sheets'
  },
  {
    id: 'series-b-pitch-deck',
    title: 'Institutional Series B Pitch Deck',
    category: 'Strategy',
    deliverableType: 'decks',
    deliverableLabel: '16:9 Presentation (.pptx)',
    inputsRequired: ['Market Opportunity Size', 'Unit Economics (CAC/LTV)', 'Financial Trajectory', 'Product Vision'],
    capabilitiesUsed: ['Native Shape Layout Engine', 'Slide Typography System', 'PowerPoint Exporter'],
    description: '12-slide venture capital deck formatted in native 16:9 widescreen PowerPoint with structured problem, traction, and market architecture.',
    defaultPrompt: 'Create a 12-slide institutional Series B pitch deck highlighting $15M ARR milestone, 138% net retention, competitive moat, and $50M growth plan.',
    targetStudio: 'decks'
  },
  {
    id: 'soc2-security-architecture',
    title: 'Enterprise SOC 2 Zero-Trust Architecture',
    category: 'Governance',
    deliverableType: 'diagrams',
    deliverableLabel: 'System Architecture (.svg)',
    inputsRequired: ['Identity Provider', 'VPC Boundaries', 'Data Ingestion Tiers', 'Audit Log Storage'],
    capabilitiesUsed: ['Mermaid Diagram Engine', 'Topology Validator', 'Vector SVG Exporter'],
    description: 'Complete multi-tier enterprise architecture blueprint illustrating KMS encryption, IAM policy enforcement, and audit telemetry.',
    defaultPrompt: 'Produce an enterprise SOC 2 Type II compliant cloud security topology diagram highlighting microsegmentation, AWS/GCP KMS envelope encryption, and telemetry sinks.',
    targetStudio: 'diagrams'
  },
  {
    id: 'omnichannel-working-capital',
    title: 'Omnichannel Cash Flow & Inventory Waterfall',
    category: 'Operations',
    deliverableType: 'sheets',
    deliverableLabel: 'Operational Model (.xlsx)',
    inputsRequired: ['Lead Time in Days', 'Reorder Point Safety Stock', 'Gross Margin %', 'Days Payable Outstanding'],
    capabilitiesUsed: ['Inventory Turnover Logic', 'Working Capital Engine', 'Excel Exporter'],
    description: 'Working capital model tracking inventory turnover, supplier credit terms, cash conversion cycle, and stockout risk buffers.',
    defaultPrompt: 'Generate an omnichannel inventory working capital and cash conversion cycle forecast with seasonal safety stock buffers and supplier payment terms.',
    targetStudio: 'sheets'
  },
  {
    id: 'clinical-trial-budget',
    title: 'Phase II Clinical Trial Budget & Protocol Plan',
    category: 'Governance',
    deliverableType: 'docs',
    deliverableLabel: 'Executive Brief (.docx)',
    inputsRequired: ['Patient Cohort Size', 'Trial Site Count', 'Monitoring Frequency', 'FDA Filing Timeline'],
    capabilitiesUsed: ['Regulatory Knowledge Graph', 'Clinical KPI Matrix', 'Word Exporter'],
    description: 'Executive clinical study protocol document with investigator grants, site monitoring milestones, patient retention budgets, and FDA 21 CFR compliance.',
    defaultPrompt: 'Draft an executive Phase II clinical trial budget and protocol governance brief with patient enrollment schedules, investigator milestone grants, and FDA 21 CFR compliance notes.',
    targetStudio: 'docs'
  }
];

interface TemplateLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchTemplate: (template: WorkflowTemplate) => void;
}

export const TemplateLauncherModal: React.FC<TemplateLauncherModalProps> = ({
  isOpen,
  onClose,
  onLaunchTemplate
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Strategy', 'Finance', 'Growth', 'Operations', 'Governance'];

  const filtered = WORKFLOW_TEMPLATES.filter(tpl => {
    const matchesSearch = tpl.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tpl.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tpl.inputsRequired.some(i => i.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = selectedCategory === 'All' || tpl.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const getDeliverableIcon = (type: string) => {
    switch (type) {
      case 'sheets': return <Table className="w-3.5 h-3.5 text-brand-forest" />;
      case 'decks': return <Presentation className="w-3.5 h-3.5 text-brand-ochre" />;
      case 'docs': return <FileText className="w-3.5 h-3.5 text-ink-primary dark:text-ink-dark" />;
      case 'diagrams': return <GitBranch className="w-3.5 h-3.5 text-brand-clay" />;
      default: return <Layers className="w-3.5 h-3.5" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Solid Opaque Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md"
          />

          {/* Modal Container - Solid 100% Opaque Surface */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="w-full max-w-3xl bg-white dark:bg-neutral-900 border border-hairline-light dark:border-hairline-dark rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-brand-clay/10 text-brand-clay flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-ink-primary dark:text-ink-dark">
                    Business Workflow & Deliverable Templates
                  </h2>
                  <p className="text-[11px] text-ink-muted">
                    Pre-configured institutional models, pitch decks, executive briefs, and architectures.
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Filters */}
            <div className="px-6 py-3 border-b border-hairline-light dark:border-hairline-dark bg-canvas-warm/40 dark:bg-canvas-dark flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  placeholder="Search templates, inputs, formulas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark focus:outline-hidden focus:border-brand-clay transition-colors"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`relative px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors shrink-0 isolate ${
                        isSelected
                          ? 'text-white dark:text-neutral-900 font-semibold'
                          : 'text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark'
                      }`}
                    >
                      {isSelected && (
                        <motion.div
                          layoutId="activeModalCategoryPill"
                          className="absolute inset-0 bg-neutral-900 dark:bg-neutral-100 rounded-md z-0 shadow-xs"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Template List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {filtered.length === 0 ? (
                <div className="text-center py-12 text-ink-muted text-xs">
                  No matching workflow templates found.
                </div>
              ) : (
                filtered.map((tpl) => (
                  <motion.div
                    key={tpl.id}
                    whileHover={{ y: -2 }}
                    className="p-4 rounded-2xl border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark hover:border-brand-clay/30 hover:shadow-spatial transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-canvas-warm dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-ink-secondary dark:text-neutral-300">
                          {getDeliverableIcon(tpl.deliverableType)}
                          <span>{tpl.deliverableLabel}</span>
                        </span>
                        <span className="text-[10px] font-mono text-ink-muted uppercase">
                          {tpl.category}
                        </span>
                      </div>

                      <h3 className="text-xs font-semibold text-ink-primary dark:text-ink-dark group-hover:text-brand-clay transition-colors">
                        {tpl.title}
                      </h3>

                      <p className="text-[11px] text-ink-muted line-clamp-2 leading-relaxed font-normal">
                        {tpl.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-ink-muted">
                        <span className="font-semibold text-ink-secondary dark:text-neutral-400">Inputs:</span>
                        {tpl.inputsRequired.map((inp, idx) => (
                          <span key={idx} className="bg-canvas-warm dark:bg-neutral-900 px-1.5 py-0.5 rounded font-mono">
                            {inp}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          onLaunchTemplate(tpl);
                          onClose();
                        }}
                        className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-xs font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <span>Launch Workflow</span>
                        <ArrowRight className="w-3 h-3" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
