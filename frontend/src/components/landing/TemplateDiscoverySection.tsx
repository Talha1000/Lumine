'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Table, Presentation, FileText, GitBranch, Sparkles } from 'lucide-react';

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
    id: 'saas-capacity-model',
    title: 'SaaS 3-Year ARR & Quota Capacity Model',
    category: 'Finance',
    description: 'Dynamic three-statement SaaS revenue waterfall with cohort expansion, quota capacity tiers, and live sensitivity sliders.',
    produces: 'Financial Model (.xlsx) + Investor Slide (.pptx)',
    inputsRequired: 'AE headcount ramp, average annual quota, gross margin, logo churn rate.',
    capabilitiesUsed: ['Financial Modeler', 'Presentation Studio'],
    launchPrompt: 'Construct a 3-year SaaS Net ARR capacity and revenue waterfall model with cohort expansion and hiring ramp'
  },
  {
    id: 'lbo-valuation-memo',
    title: 'M&A Valuation & Debt Covenant Stress-Test',
    category: 'Finance',
    description: 'Institutional-grade leveraged buyout analysis evaluating debt tranches, interest coverage covenants, and returns sensitivity tables.',
    produces: 'Multi-Tranche Model (.xlsx) + Underwriting Memo (.docx)',
    inputsRequired: 'Target TTM EBITDA, entry multiple, debt leverage ratio, capex requirements.',
    capabilitiesUsed: ['Financial Modeler', 'Document Studio'],
    launchPrompt: 'Build an institutional M&A valuation and LBO model with 1.35x DSCR debt covenants and returns sensitivity matrix'
  },
  {
    id: 'series-b-pitch',
    title: 'Institutional Series B Investor Pitch Deck',
    category: 'Strategy',
    description: '12-slide venture capital deck formatted in native 16:9 widescreen PowerPoint with structured problem, traction, and market architecture.',
    produces: '16:9 Presentation (.pptx) + Executive Summary (.docx)',
    inputsRequired: 'ARR traction, net retention rate, customer acquisition payback, funding ask.',
    capabilitiesUsed: ['Presentation Studio', 'Visual Architect'],
    launchPrompt: 'Create a 12-slide institutional Series B pitch deck highlighting $15M ARR milestone, 138% net retention, competitive moat, and $50M growth plan'
  },
  {
    id: 'soc2-cloud-topology',
    title: 'Enterprise SOC 2 Zero-Trust Cloud Architecture',
    category: 'Governance',
    description: 'Complete multi-tier enterprise architecture blueprint illustrating KMS encryption, IAM policy enforcement, and audit telemetry.',
    produces: 'Vector Architecture (.svg) + Compliance Memo (.docx)',
    inputsRequired: 'Cloud provider, VPC boundaries, identity provider, KMS encryption strategy.',
    capabilitiesUsed: ['Visual Architect', 'Document Studio'],
    launchPrompt: 'Produce an enterprise SOC 2 Type II compliant cloud security topology diagram highlighting microsegmentation, AWS/GCP KMS envelope encryption, and telemetry sinks'
  },
  {
    id: 'clinical-trial-budget',
    title: 'Phase II Clinical Protocol & Site Budget Plan',
    category: 'Governance',
    description: 'Executive clinical study protocol document with investigator grants, site monitoring milestones, patient retention budgets, and FDA 21 CFR compliance.',
    produces: 'Clinical Protocol (.docx) + Site Budget (.xlsx)',
    inputsRequired: 'Patient cohort size, investigator site count, monitoring cycle frequency.',
    capabilitiesUsed: ['Document Studio', 'Financial Modeler'],
    launchPrompt: 'Draft an executive Phase II clinical trial budget and protocol governance brief with patient enrollment schedules, investigator milestone grants, and FDA 21 CFR compliance notes'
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-10 text-left"
        >
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            Instant Workflows
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary dark:text-ink-dark leading-tight">
            Start from proven institutional templates. Customize everything.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary dark:text-neutral-400 leading-relaxed font-normal">
            Every template in Lumine is connected directly to genuine computational models, structured presentations, and formal documents. No generic placeholders.
          </p>
        </motion.div>

        {/* Filter and Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          {/* Category Tabs with Animated Pill */}
          <div className="flex flex-wrap gap-1 p-1 rounded-2xl bg-canvas-warm/70 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-medium transition-colors isolate ${
                    isSelected
                      ? 'text-white dark:text-neutral-950 font-semibold'
                      : 'text-ink-secondary dark:text-neutral-400 hover:text-ink-primary dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeTemplateCategoryPill"
                      className="absolute inset-0 bg-neutral-900 dark:bg-white rounded-xl shadow-xs z-0"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search templates & models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark text-ink-primary dark:text-ink-dark placeholder-ink-muted focus:outline-hidden focus:border-brand-clay"
            />
          </div>
        </div>

        {/* Template Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
          {filteredTemplates.map((tpl) => (
            <motion.div
              key={tpl.id}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="p-6 rounded-3xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark hover:border-brand-clay/40 transition-colors shadow-spatial flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-canvas-warm dark:bg-neutral-800 text-ink-secondary dark:text-neutral-400 border border-hairline-light dark:border-hairline-dark">
                    {tpl.category}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] text-ink-muted font-mono">
                    {tpl.capabilitiesUsed.join(' · ')}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-ink-primary dark:text-ink-dark group-hover:text-brand-clay transition-colors leading-snug">
                  {tpl.title}
                </h3>
                <p className="text-xs text-ink-secondary dark:text-neutral-400 mt-2 leading-relaxed font-normal">
                  {tpl.description}
                </p>

                {/* Outputs & Inputs Metadata */}
                <div className="mt-4 pt-3 border-t border-hairline-light dark:border-hairline-dark space-y-2 text-[11px]">
                  <div>
                    <span className="font-mono text-[10px] text-ink-muted block">
                      DELIVERABLE PRODUCED:
                    </span>
                    <span className="font-medium text-ink-primary dark:text-ink-dark">
                      {tpl.produces}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-ink-muted block">
                      INPUTS NEEDED:
                    </span>
                    <span className="text-ink-secondary dark:text-neutral-400 font-normal">
                      {tpl.inputsRequired}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-3 border-t border-hairline-light dark:border-hairline-dark">
                <Link
                  href={`/workspace?prompt=${encodeURIComponent(tpl.launchPrompt)}`}
                  className="w-full py-2 px-3 rounded-xl bg-canvas-warm dark:bg-neutral-800 hover:bg-neutral-900 hover:text-white dark:hover:bg-neutral-100 dark:hover:text-neutral-900 text-ink-primary dark:text-ink-dark text-xs font-medium transition-all flex items-center justify-between group/btn shadow-xs"
                >
                  <span>Launch Template</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
