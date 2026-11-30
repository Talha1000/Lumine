'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Stethoscope,
  Laptop,
  Briefcase,
  ShoppingBag,
  Factory,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Layers
} from 'lucide-react';

interface IndustryPackage {
  id: string;
  name: string;
  icon: any;
  tagline: string;
  coreKpis: string[];
  regulations: string[];
  deliverables: string[];
  samplePrompt: string;
}

const INDUSTRIES: IndustryPackage[] = [
  {
    id: 'finance',
    name: 'Financial Services & Banking',
    icon: Building2,
    tagline: 'Precision underwriting, portfolio risk, debt covenant modeling, and compliance memos.',
    coreKpis: ['Debt Service Coverage Ratio (DSCR)', 'Net Interest Margin (NIM)', 'Value at Risk (99% VaR)', 'Loan-to-Value (LTV)'],
    regulations: ['Basel III & IV Capital Accords', 'SEC Regulation D & S-X', 'FINRA Anti-Money Laundering', 'SOX 404 Controls'],
    deliverables: ['LBO & M&A Valuation Model', 'Credit Risk Underwriting Memo', 'Portfolio Stress-Test Dashboard'],
    samplePrompt: 'Build a multi-tranche LBO financial model with 1.35x DSCR debt covenant limits'
  },
  {
    id: 'tech',
    name: 'Technology & Enterprise SaaS',
    icon: Laptop,
    tagline: 'ARR growth trajectories, cohort retention, GTM sales capacity, and unit economics.',
    coreKpis: ['Net Revenue Retention (NRR)', 'Rule of 40 Efficiency', 'CAC Payback Velocity', 'Sales Rep Quota Attainment'],
    regulations: ['SOC 2 Type II Compliance', 'GDPR & CCPA Data Governance', 'ASC 606 Revenue Recognition', 'ISO 27001'],
    deliverables: ['Series A/B Financial Model', 'Enterprise Pitch Deck (16:9)', 'SaaS Unit Economics Memo'],
    samplePrompt: 'Construct a 3-year SaaS ARR forecast with hiring capacity and 125% NRR expansion'
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    icon: Stethoscope,
    tagline: 'Clinical capacity planning, pharmaceutical pipeline valuation, and provider operations.',
    coreKpis: ['Bed Occupancy & Turnover', 'Average Length of Stay (ALOS)', 'Clinical Trial Phase Progression', 'Payer Mix Contribution'],
    regulations: ['HIPAA Privacy & Security', 'FDA 21 CFR Part 11', 'HITECH Act', 'CMS Quality Measures'],
    deliverables: ['Clinical Staffing Capacity Model', 'Drug Candidate DCF Valuation', 'Hospital Operating SOP Memo'],
    samplePrompt: 'Build an operational bed capacity and nurse staffing model across 3 inpatient wards'
  },
  {
    id: 'consulting',
    name: 'Consulting & Advisory',
    icon: Briefcase,
    tagline: 'Commercial due diligence, restructuring plans, operational roadmaps, and client decks.',
    coreKpis: ['Consultant Utilization Rate', 'Effective Billable Rate (EBR)', 'Project Margin Realization', 'Time-to-Value Delivery'],
    regulations: ['Client Confidentiality Standards', 'Non-Disclosure Governance', 'Conflict of Interest Screening'],
    deliverables: ['Commercial Due Diligence Deck', 'Operational Transformation Memo', 'Cost Rationalization Model'],
    samplePrompt: 'Draft an operational restructuring plan with 18% cost reduction across supply chain units'
  },
  {
    id: 'retail',
    name: 'Retail & E-Commerce',
    icon: ShoppingBag,
    tagline: 'Inventory velocity, omnichannel CAC, merchandising margin models, and demand forecasts.',
    coreKpis: ['Customer Lifetime Value (LTV:CAC)', 'Inventory Turnover Ratio (GMROI)', 'Return Rate by SKU Class', 'Basket Size (AOV)'],
    regulations: ['PCI-DSS Level 1 Payment Security', 'Consumer Data Protection', 'FTC Truth in Advertising'],
    deliverables: ['Omnichannel Unit Margin Model', 'Seasonal Demand Forecast', 'Supplier Negotiation Strategy'],
    samplePrompt: 'Analyze SKU inventory turnover and project Q4 working capital needs'
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Supply Chain',
    icon: Factory,
    tagline: 'Plant utilization, bill of materials cost modeling, logistics lead times, and CAPEX.',
    coreKpis: ['Overall Equipment Effectiveness (OEE)', 'BOM Cost Variance', 'Safety Stock Days of Supply', 'On-Time In-Full (OTIF)'],
    regulations: ['ISO 9001 Quality Management', 'OSHA Safety Standards', 'EPA Environmental Compliance', 'ITAR / Export Control'],
    deliverables: ['Plant CAPEX Expansion Model', 'BOM Multi-Tier Cost Breakdown', 'Supply Chain Bottleneck Diagram'],
    samplePrompt: 'Model plant CAPEX return on a $12M automated CNC line with 4-year payback target'
  }
];

export const IndustryIntelligenceSection: React.FC = () => {
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryPackage>(INDUSTRIES[1]); // Default to SaaS

  return (
    <section id="industries" className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle/50 dark:bg-canvas-dark-subtle/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12 text-left">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            Domain-Specific Intelligence
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary-light dark:text-ink-primary-dark leading-tight">
            One platform. Native intelligence across every major industry.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
            Lumine does not treat banking, biotechnology, and enterprise software as identical generic text tasks. Domain terminology, regulatory constraints, and standard business metrics are architecturally built-in.
          </p>
        </div>

        {/* Industry Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            const isSelected = selectedIndustry.id === ind.id;
            return (
              <button
                key={ind.id}
                onClick={() => setSelectedIndustry(ind)}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-neutral-900 dark:border-white shadow-card ring-1 ring-neutral-900/10'
                    : 'bg-white dark:bg-surface-dark border-hairline-light dark:border-hairline-dark text-ink-secondary-light dark:text-ink-secondary-dark hover:border-neutral-400 dark:hover:border-neutral-600'
                }`}
              >
                <Icon className="w-4 h-4 mb-2 shrink-0" />
                <span className="text-xs font-medium leading-tight line-clamp-2">
                  {ind.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Industry Deep-Dive Card */}
        <div className="rounded-3xl bg-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong p-6 sm:p-8 shadow-spatial text-left">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-hairline-light dark:border-hairline-dark">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark flex items-center justify-center shrink-0">
                <selectedIndustry.icon className="w-5 h-5 text-brand-clay" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-ink-primary-light dark:text-ink-primary-dark">
                  {selectedIndustry.name} Intelligence Package
                </h3>
                <p className="text-xs text-ink-secondary-light dark:text-ink-secondary-dark mt-0.5">
                  {selectedIndustry.tagline}
                </p>
              </div>
            </div>

            <Link
              href={`/workspace?prompt=${encodeURIComponent(selectedIndustry.samplePrompt)}`}
              className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0 btn-tactile"
            >
              <span>Launch this Workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            
            {/* Column 1: Core Domain KPIs */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark font-semibold flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-brand-clay" />
                <span>Primary Benchmark KPIs</span>
              </span>
              <div className="space-y-2">
                {selectedIndustry.coreKpis.map((kpi, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-xs font-medium text-ink-primary-light dark:text-ink-primary-dark flex items-center justify-between">
                    <span>{kpi}</span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">Formula Linked</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Governance & Regulation Context */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Regulatory Grounding</span>
              </span>
              <div className="space-y-2">
                {selectedIndustry.regulations.map((reg, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-xs text-ink-secondary-light dark:text-ink-secondary-dark flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span>{reg}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Specialized Deliverables */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark font-semibold flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-brand-ochre" />
                <span>Native Deliverables</span>
              </span>
              <div className="space-y-2">
                {selectedIndustry.deliverables.map((deliv, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark text-xs font-medium text-ink-primary-light dark:text-ink-primary-dark flex items-center justify-between">
                    <span>{deliv}</span>
                    <span className="text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono">Office Native</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
