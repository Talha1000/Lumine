'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface IndustryProfile {
  num: string;
  id: string;
  name: string;
  summary: string;
  kpis: string[];
  regulations: string[];
  deliverables: string[];
  samplePrompt: string;
}

const INDUSTRIES: IndustryProfile[] = [
  {
    num: '01',
    id: 'finance',
    name: 'Financial Services & Banking',
    summary: 'Underwriting workflows, portfolio stress scenarios, and debt covenant structures informed by institutional reporting conventions.',
    kpis: ['Debt Service Coverage (DSCR)', 'Net Interest Margin (NIM)', '99% Value at Risk', 'Return on Equity'],
    regulations: ['Basel III & IV Liquidity', 'SEC Reg D / S-X Framing', 'SOX 404 Control Notes'],
    deliverables: ['LBO & M&A Valuation (.xlsx)', 'Credit Underwriting Brief (.docx)', 'Capital Sensitivity Deck (.pptx)'],
    samplePrompt: 'Build a multi-tranche LBO financial model with 1.35x DSCR debt covenant limits',
  },
  {
    num: '02',
    id: 'tech',
    name: 'Technology & Enterprise SaaS',
    summary: 'Quota-capacity expansion, cohort retention curves, and cloud unit economics calibrated against Bessemer and SEC public filings.',
    kpis: ['Net Revenue Retention (NRR)', 'Rule of 40 Index', 'CAC Payback Velocity', 'Magic Number'],
    regulations: ['ASC 606 Recognition Rules', 'SOC 2 Type II Architecture', 'GDPR & CCPA Isolation'],
    deliverables: ['3-Year SaaS ARR Model (.xlsx)', 'Series B Board Deck (.pptx)', 'Zero-Trust Topology (.svg)'],
    samplePrompt: 'Construct a 3-year SaaS ARR forecast with hiring capacity and 125% NRR expansion',
  },
  {
    num: '03',
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    summary: 'Clinical staffing models, patient capacity forecasting, and regulatory documentation profiles tailored to provider operations.',
    kpis: ['Inpatient Occupancy Rate', 'Average Length of Stay', 'Clinical Phase Progression', 'Payer Mix Yield'],
    regulations: ['HIPAA Privacy Context', 'FDA 21 CFR Part 11', 'CMS Quality Benchmarks'],
    deliverables: ['Ward Capacity Model (.xlsx)', 'Clinical Trial Budget (.docx)', 'Hospital SOP Brief (.pdf)'],
    samplePrompt: 'Build an operational bed capacity and nurse staffing model across 3 inpatient wards',
  },
  {
    num: '04',
    id: 'consulting',
    name: 'Consulting & Advisory',
    summary: 'Engagement margin modeling, commercial due diligence structures, and client-facing executive narratives generated in one workspace.',
    kpis: ['Billable Utilization Rate', 'Effective Realization', 'Engagement Margin', 'Pipeline Win Rate'],
    regulations: ['Confidentiality Screening', 'Engagement Independence', 'Audit Trail Standards'],
    deliverables: ['Due Diligence Deck (.pptx)', 'Cost Restructuring Plan (.docx)', 'Practice Staffing Model (.xlsx)'],
    samplePrompt: 'Draft an operational restructuring plan with 18% cost reduction across supply chain units',
  },
  {
    num: '05',
    id: 'retail',
    name: 'Retail & E-Commerce',
    summary: 'Omnichannel margin waterfalls, inventory turnover cycles, and seasonal working-capital forecasts built for merchandising teams.',
    kpis: ['LTV to CAC Ratio', 'GMROI Inventory Turn', 'Average Order Value', 'Net Return Rate'],
    regulations: ['PCI-DSS Scope Framing', 'Consumer Privacy Rules', 'FTC Disclosure Guidelines'],
    deliverables: ['Working Capital Forecast (.xlsx)', 'Seasonal Merchandising Deck (.pptx)', 'Supplier Brief (.docx)'],
    samplePrompt: 'Analyze SKU inventory turnover and project Q4 working capital needs',
  },
  {
    num: '06',
    id: 'manufacturing',
    name: 'Manufacturing & Supply Chain',
    summary: 'Bill-of-materials cost rollups, plant equipment payback projections, and bottleneck diagrams for industrial operators.',
    kpis: ['Overall Equipment Eff. (OEE)', 'BOM Cost Variance', 'On-Time In-Full (OTIF)', 'Days Sales Inventory'],
    regulations: ['ISO 9001 Quality Frame', 'OSHA Safety Context', 'RoHS / REACH Compliance'],
    deliverables: ['Plant CAPEX Model (.xlsx)', 'Supply Bottleneck Graph (.svg)', 'Operational SOP (.docx)'],
    samplePrompt: 'Model plant CAPEX return on a $12M automated CNC line with 4-year payback target',
  },
];

export const IndustryIntelligenceSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(1); // Default to Tech & SaaS
  const selected = INDUSTRIES[activeIndex];

  return (
    <section id="industries" className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Header + Clean Editorial Index (Cols 1-5) */}
          <div className="lg:col-span-5 text-left">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
              05 · Industry Intelligence
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.08] mb-4">
              Domain-aware reasoning{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                across industries.
              </span>
            </h2>
            <p className="text-xs sm:text-[13px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed mb-8">
              Configurable intelligence profiles adapt terminology, benchmark metrics, and regulatory context to each sector without building separate tools.
            </p>

            {/* Hairline Editorial List */}
            <div className="border-t border-hairline-light dark:border-hairline-dark divide-y divide-hairline-light dark:divide-hairline-dark">
              {INDUSTRIES.map((ind, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="w-full py-3.5 flex items-center justify-between text-left group transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`font-mono text-[11px] transition-colors ${
                          isSelected ? 'text-brand-clay font-semibold' : 'text-ink-muted'
                        }`}
                      >
                        {ind.num}
                      </span>
                      <span
                        className={`text-sm transition-colors ${
                          isSelected
                            ? 'font-medium text-ink-primary dark:text-ink-dark'
                            : 'text-ink-secondary dark:text-ink-secondary-dark group-hover:text-ink-primary dark:group-hover:text-ink-dark'
                        }`}
                      >
                        {ind.name}
                      </span>
                    </div>

                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-opacity ${
                        isSelected ? 'bg-brand-clay opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Editorial Intelligence Dossier (Cols 6-12) */}
          <div className="lg:col-span-7 lg:pt-6">
            <div className="rounded-[24px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-6 sm:p-9 text-left">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-hairline-light dark:border-hairline-dark">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block mb-1">
                        INDUSTRY PROFILE · {selected.num}
                      </span>
                      <h3 className="font-display text-2xl font-medium text-ink-primary dark:text-ink-dark">
                        {selected.name}
                      </h3>
                    </div>
                    <Link
                      href={`/workspace?prompt=${encodeURIComponent(selected.samplePrompt)}`}
                      className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5 shrink-0 btn-tactile"
                    >
                      <span>Launch Workflow</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                    {selected.summary}
                  </p>

                  {/* Typographic Spec Columns (No nested cards) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block mb-2.5">
                        Benchmark KPIs
                      </span>
                      <ul className="space-y-1.5 text-xs text-ink-primary dark:text-ink-dark font-medium">
                        {selected.kpis.map((kpi) => (
                          <li key={kpi} className="leading-snug">
                            {kpi}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block mb-2.5">
                        Compliance Context
                      </span>
                      <ul className="space-y-1.5 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                        {selected.regulations.map((reg) => (
                          <li key={reg} className="leading-snug">
                            {reg}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted block mb-2.5">
                        Native Outputs
                      </span>
                      <ul className="space-y-1.5 text-xs text-brand-clay font-medium">
                        {selected.deliverables.map((del) => (
                          <li key={del} className="leading-snug">
                            {del}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
