'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Building2, Cpu, Stethoscope, Briefcase, ShoppingBag, Factory } from 'lucide-react';

export interface IndustryContext {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  iconName: string;
  kpis: string[];
  regulatory: string[];
  description: string;
}

export const INDUSTRIES: IndustryContext[] = [
  {
    id: 'tech_saas',
    name: 'Technology & Enterprise SaaS',
    shortName: 'Tech & SaaS',
    badge: 'ARR · NRR · LTV',
    iconName: 'Cpu',
    kpis: ['Net ARR Growth', 'Net Retention (NRR)', 'CAC Payback Period', 'Rule of 40', 'Gross Margin (80%+)'],
    regulatory: ['SOC 2 Type II', 'ISO 27001', 'GDPR / CCPA'],
    description: 'B2B subscription mechanics, cohort retention curves, quota-capacity models, and cloud unit economics.'
  },
  {
    id: 'financial_services',
    name: 'Financial Services & Banking',
    shortName: 'Banking & Finance',
    badge: 'NIM · Tier 1 · ROE',
    iconName: 'Building2',
    kpis: ['Net Interest Margin (NIM)', 'Tier 1 Capital Ratio', 'Cost of Funds', 'Return on Equity (ROE)', 'NPL Ratio'],
    regulatory: ['Basel III / IV', 'Dodd-Frank', 'FINRA / SEC Reg BI'],
    description: 'Balance sheet asset-liability modeling, interest rate sensitivity, credit risk provisioning, and portfolio yield.'
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    shortName: 'Healthcare',
    badge: 'FDA · HIPAA · P/E',
    iconName: 'Stethoscope',
    kpis: ['Clinical Trial Velocity', 'Patient Acquisition Cost', 'Operating Margin', 'Bed Occupancy Rate', 'Payer Reimbursement Yield'],
    regulatory: ['HIPAA / HITECH', 'FDA 21 CFR Part 11', 'CMS Billing Rules'],
    description: 'Clinical trial budgeting, pharma pipeline NPV, provider revenue cycle management, and compliance audits.'
  },
  {
    id: 'consulting',
    name: 'Consulting & Advisory',
    shortName: 'Advisory',
    badge: 'Realization · Utl',
    iconName: 'Briefcase',
    kpis: ['Billable Utilization (85%+)', 'Blended Realization Rate', 'Revenue per Consultant', 'Engagement Margin', 'Pipeline Win Rate'],
    regulatory: ['AICPA Standards', 'Engagement Independence', 'Conflict of Interest Screening'],
    description: 'Time & materials vs fixed-fee profitability, pyramid staffing ratios, client proposal frameworks, and deliverables.'
  },
  {
    id: 'retail',
    name: 'Retail & Multi-Channel Commerce',
    shortName: 'Retail & E-Com',
    badge: 'AOV · ROAS · GMROI',
    iconName: 'ShoppingBag',
    kpis: ['Average Order Value (AOV)', 'Customer Acquisition Cost (CAC)', 'Return on Ad Spend (ROAS)', 'Gross Margin Return on Inventory (GMROI)', 'Return Rate'],
    regulatory: ['PCI-DSS Level 1', 'FTC Truth in Advertising', 'Consumer Privacy Acts'],
    description: 'Inventory turn cycles, omnichannel margin waterfall, seasonal working capital, and paid media efficiency.'
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing & Supply Chain',
    shortName: 'Manufacturing',
    badge: 'OEE · OTIF · DSI',
    iconName: 'Factory',
    kpis: ['Overall Equipment Effectiveness (OEE)', 'On-Time In-Full (OTIF)', 'Days Sales of Inventory (DSI)', 'Scrap & Rework Rate', 'Unit Production Cost'],
    regulatory: ['ISO 9001 / 14001', 'OSHA Safety Standards', 'RoHS / REACH Compliance'],
    description: 'Bill of Materials cost rollups, capacity bottlenecks, vendor lead time volatility, and equipment payback.'
  }
];

interface IndustrySelectorProps {
  selectedIndustryId: string;
  onSelectIndustry: (industry: IndustryContext) => void;
}

export const IndustrySelector: React.FC<IndustrySelectorProps> = ({
  selectedIndustryId,
  onSelectIndustry
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeIndustry = INDUSTRIES.find(i => i.id === selectedIndustryId) || INDUSTRIES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderIcon = (name: string, className: string = "w-3.5 h-3.5") => {
    switch (name) {
      case 'Cpu': return <Cpu className={className} />;
      case 'Building2': return <Building2 className={className} />;
      case 'Stethoscope': return <Stethoscope className={className} />;
      case 'Briefcase': return <Briefcase className={className} />;
      case 'ShoppingBag': return <ShoppingBag className={className} />;
      case 'Factory': return <Factory className={className} />;
      default: return <Cpu className={className} />;
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark hover:bg-canvas-warm/80 dark:hover:bg-neutral-900 transition-colors text-xs whitespace-nowrap shrink-0"
        title="Select Industry Domain Context"
      >
        <span className="text-brand-clay dark:text-brand-ochre shrink-0">
          {renderIcon(activeIndustry.iconName, "w-3.5 h-3.5")}
        </span>
        <div className="text-left hidden sm:block">
          <span className="font-medium text-ink-primary dark:text-ink-dark block leading-none whitespace-nowrap">
            {activeIndustry.shortName}
          </span>
        </div>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-ink-muted font-mono hidden 2xl:inline-block whitespace-nowrap">
          {activeIndustry.badge}
        </span>
        <ChevronDown className="w-3 h-3 text-ink-muted ml-0.5 shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-80 bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-xl shadow-float p-2 z-50 text-xs">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-ink-muted uppercase tracking-wider border-b border-hairline-light dark:border-hairline-dark mb-1">
            Industry Intelligence Context
          </div>
          <div className="space-y-1 max-h-72 overflow-y-auto">
            {INDUSTRIES.map((ind) => {
              const isSelected = ind.id === activeIndustry.id;
              return (
                <button
                  key={ind.id}
                  onClick={() => {
                    onSelectIndustry(ind);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2 rounded-lg transition-colors flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-brand-clay/10 text-brand-clay border border-brand-clay/20'
                      : 'hover:bg-canvas-warm dark:hover:bg-neutral-900 text-ink-primary dark:text-ink-dark'
                  }`}
                >
                  <div className={`p-1.5 rounded-md shrink-0 mt-0.5 ${
                    isSelected ? 'bg-brand-clay text-white' : 'bg-neutral-100 dark:bg-neutral-800 text-ink-muted'
                  }`}>
                    {renderIcon(ind.iconName, "w-3.5 h-3.5")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs truncate">{ind.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-clay shrink-0" />}
                    </div>
                    <p className="text-[11px] text-ink-muted line-clamp-1 mt-0.5">
                      {ind.description}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[9px] text-ink-muted font-mono">
                      <span>KPIs: {ind.kpis.slice(0, 2).join(' · ')}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
