'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  Search,
  Table,
  Presentation,
  FileText,
  GitBranch,
  Layers,
  Filter
} from 'lucide-react';

interface TemplateItem {
  id: string;
  title: string;
  category: 'Strategy' | 'Finance' | 'Growth' | 'Operations' | 'Governance';
  description: string;
  produces: string;
  inputsRequired: string;
  capabilitiesUsed: string[];
  launchPrompt: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'series-a-runway',
    title: 'Series A GTM Capacity & Runway Modeler',
    category: 'Finance',
    description: 'Dynamic financial model calculating headcount ramp, quota attainment, net logo churn, and cash runway projections.',
    produces: 'Excel Model (.xlsx) + 12-Slide Pitch Deck (.pptx)',
    inputsRequired: 'Current cash balance, monthly gross burn, sales rep headcount, and target quota.',
    capabilitiesUsed: ['Financial Modeler', 'Presentation Studio', 'Pandas Engine'],
    launchPrompt: 'Build a Series A GTM sales capacity and 24-month cash runway projection model with 3 hiring scenarios'
  },
  {
    id: 'saas-unit-economics',
    title: 'B2B SaaS Cohort Retention & Unit Economics',
    category: 'Growth',
    description: 'Calculates CAC payback velocity, Net Revenue Retention (NRR), LTV:CAC ratios, and gross margin by customer tier.',
    produces: 'Cohort Spreadsheets (.xlsx) + Executive Strategy Memo (.docx)',
    inputsRequired: 'Monthly acquisition spend, customer signup cohorts, monthly recurring revenue, churn.',
    capabilitiesUsed: ['Data Analyzer', 'Document Studio', 'Empirical Benchmarks'],
    launchPrompt: 'Analyze B2B SaaS cohort retention and unit economics with 130% NRR expansion assumptions'
  },
  {
    id: 'ma-lbo-diligence',
    title: 'M&A Buyout & Debt Covenant Underwriting',
    category: 'Finance',
    description: 'Multi-tranche leveraged buyout model evaluating senior debt service coverage, mezzanine interest, and IRR waterfall.',
    produces: 'LBO Pro-Forma (.xlsx) + Board Approval Deck (.pptx)',
    inputsRequired: 'Target EBITDA, purchase price multiple, senior leverage multiple, exit cap rate.',
    capabilitiesUsed: ['Financial Modeler', 'Presentation Studio'],
    launchPrompt: 'Create an LBO financial model with senior debt covenants and 5-year IRR sensitivity matrix'
  },
  {
    id: 'soc2-security-architecture',
    title: 'SOC 2 Type II Cloud Infrastructure Topology',
    category: 'Governance',
    description: 'End-to-end security architecture mapping client edge, API gateway, multi-tenant databases, and encryption boundaries.',
    produces: 'Vector System Diagram (.svg) + Compliance Architecture Memo (.docx)',
    inputsRequired: 'Cloud provider services, authentication providers, data storage layers.',
    capabilitiesUsed: ['Diagram Studio', 'Document Studio'],
    launchPrompt: 'Generate a SOC 2 Type II compliant cloud microservices security architecture diagram and audit memo'
  },
  {
    id: 'commercial-due-diligence',
    title: 'Commercial Due Diligence Strategy Report',
    category: 'Strategy',
    description: 'Institutional-grade market sizing, competitive landscape comparison, and customer interview synthesis.',
    produces: 'Executive Due Diligence Report (.docx) + Executive Summary Deck (.pptx)',
    inputsRequired: 'Target company industry, core product line, competitive set, market growth rates.',
    capabilitiesUsed: ['Document Studio', 'Presentation Creator', 'SEC Grounding'],
    launchPrompt: 'Draft a commercial due diligence report for an enterprise workflow automation acquisition'
  },
  {
    id: 'supply-chain-capex',
    title: 'Plant Modernization & CAPEX Payback Analysis',
    category: 'Operations',
    description: 'Capital expenditure model comparing automated equipment lines, labor efficiency, maintenance downtime, and payback period.',
    produces: 'CAPEX Model (.xlsx) + Operational SOP Brief (.docx)',
    inputsRequired: 'Equipment initial outlay, estimated annual labor savings, scrap rate reduction.',
    capabilitiesUsed: ['Financial Modeler', 'Document Studio'],
    launchPrompt: 'Model manufacturing plant CAPEX return on a $15M automated production facility with 4-year payback'
  }
];

export const TemplateDiscoverySection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Strategy', 'Finance', 'Growth', 'Operations', 'Governance'];

  const filteredTemplates = TEMPLATES.filter((tpl) => {
    const matchesCategory = selectedCategory === 'All' || tpl.category === selectedCategory;
    const matchesSearch =
      tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.produces.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="templates" className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-10 text-left">
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            Instant Workflows
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary-light dark:text-ink-primary-dark leading-tight">
            Start from proven institutional templates. Customize everything.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary-light dark:text-ink-secondary-dark leading-relaxed">
            Every template in Lumine is connected directly to genuine computational models, structured presentations, and formal documents. No generic placeholders.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-neutral-800 text-ink-primary-light dark:text-ink-primary-dark shadow-subtle'
                    : 'text-ink-secondary-light dark:text-ink-secondary-dark hover:text-ink-primary-light'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-ink-muted-light dark:text-ink-muted-dark absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search templates & models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong text-ink-primary-light dark:text-ink-primary-dark placeholder-ink-muted-light focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
            />
          </div>
        </div>

        {/* Template Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
          {filteredTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-6 rounded-3xl bg-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong hover:border-neutral-400 dark:hover:border-neutral-600 transition-all shadow-card flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-neutral-100 dark:bg-neutral-800 text-ink-secondary-light dark:text-ink-secondary-dark border border-hairline-light dark:border-hairline-dark">
                    {tpl.category}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-ink-muted-light dark:text-ink-muted-dark font-mono">
                    {tpl.capabilitiesUsed.join(' · ')}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-ink-primary-light dark:text-ink-primary-dark group-hover:text-brand-clay transition-colors leading-snug">
                  {tpl.title}
                </h3>
                <p className="text-xs text-ink-secondary-light dark:text-ink-secondary-dark mt-2 leading-relaxed">
                  {tpl.description}
                </p>

                {/* Outputs & Inputs Metadata */}
                <div className="mt-4 pt-3 border-t border-hairline-light dark:border-hairline-dark space-y-2 text-[11px]">
                  <div>
                    <span className="font-mono text-[10px] text-ink-muted-light dark:text-ink-muted-dark block">
                      DELIVERABLE PRODUCED:
                    </span>
                    <span className="font-medium text-ink-primary-light dark:text-ink-primary-dark">
                      {tpl.produces}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-ink-muted-light dark:text-ink-muted-dark block">
                      INPUTS NEEDED:
                    </span>
                    <span className="text-ink-secondary-light dark:text-ink-secondary-dark">
                      {tpl.inputsRequired}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-3 border-t border-hairline-light dark:border-hairline-dark">
                <Link
                  href={`/workspace?prompt=${encodeURIComponent(tpl.launchPrompt)}`}
                  className="w-full py-2 px-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 text-ink-primary-light dark:text-ink-primary-dark text-xs font-medium transition-all flex items-center justify-between group/btn"
                >
                  <span>Launch Template</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
