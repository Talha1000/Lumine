'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface TemplateItem {
  id: string;
  title: string;
  category: 'Strategy' | 'Finance' | 'Operations' | 'Governance';
  produces: string;
  launchPrompt: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'saas-capacity-model',
    title: 'SaaS 3-Year ARR & Quota Capacity Model',
    category: 'Finance',
    produces: '.xlsx + .pptx',
    launchPrompt: 'Construct a 3-year SaaS Net ARR capacity and revenue waterfall model with cohort expansion and hiring ramp',
  },
  {
    id: 'lbo-valuation-memo',
    title: 'M&A Valuation & Debt Covenant Stress-Test',
    category: 'Finance',
    produces: '.xlsx + .docx',
    launchPrompt: 'Build an institutional M&A valuation and LBO model with 1.35x DSCR debt covenants and returns sensitivity matrix',
  },
  {
    id: 'series-b-pitch',
    title: 'Institutional Series B Investor Pitch Deck',
    category: 'Strategy',
    produces: '.pptx + .docx',
    launchPrompt: 'Create a 12-slide institutional Series B pitch deck highlighting $15M ARR milestone, 138% net retention, and $50M growth plan',
  },
  {
    id: 'soc2-cloud-topology',
    title: 'Enterprise SOC 2 Zero-Trust Cloud Architecture',
    category: 'Governance',
    produces: '.svg + .docx',
    launchPrompt: 'Produce an enterprise SOC 2 Type II compliant cloud security topology diagram highlighting microsegmentation and KMS encryption',
  },
  {
    id: 'clinical-trial-budget',
    title: 'Phase II Clinical Protocol & Site Budget Plan',
    category: 'Governance',
    produces: '.docx + .xlsx',
    launchPrompt: 'Draft an executive Phase II clinical trial budget and protocol governance brief with patient enrollment schedules and FDA 21 CFR compliance notes',
  },
  {
    id: 'supply-chain-capex',
    title: 'Plant Modernization & CAPEX Payback Analysis',
    category: 'Operations',
    produces: '.xlsx + .docx',
    launchPrompt: 'Model manufacturing plant CAPEX return on a $15M automated production facility with 4-year payback',
  },
];

export const TemplateDiscoverySection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', 'Strategy', 'Finance', 'Operations', 'Governance'];

  const filtered = TEMPLATES.filter(
    (t) => selectedCategory === 'All' || t.category === selectedCategory
  );

  return (
    <section id="templates" className="py-20 md:py-24 border-t border-hairline-light dark:border-hairline-dark overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 text-left">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-2.5">
              Ready Workflows
            </span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark">
              Begin from structured templates.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors isolate ${
                    active
                      ? 'text-white dark:text-ink-primary'
                      : 'text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="templateCategoryStripPill"
                      className="absolute inset-0 bg-ink-primary dark:bg-ink-dark rounded-full z-0"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Horizontal Editorial Track (Edge-to-Edge Container Alignment) */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 border-t border-hairline-light dark:border-hairline-dark pt-6 text-left">
          {filtered.map((tpl, idx) => (
            <Link
              key={tpl.id}
              href={`/workspace?prompt=${encodeURIComponent(tpl.launchPrompt)}`}
              className="group py-3 border-b border-hairline-light dark:border-hairline-dark flex items-start justify-between gap-4 transition-colors hover:border-brand-clay"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono text-ink-muted uppercase">
                  <span className="text-brand-clay font-semibold">0{idx + 1}</span>
                  <span>·</span>
                  <span>{tpl.category}</span>
                  <span>·</span>
                  <span>{tpl.produces}</span>
                </div>
                <h3 className="text-sm sm:text-[15px] font-medium text-ink-primary dark:text-ink-dark group-hover:text-brand-clay transition-colors leading-snug">
                  {tpl.title}
                </h3>
              </div>
              <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-brand-clay group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-1" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
