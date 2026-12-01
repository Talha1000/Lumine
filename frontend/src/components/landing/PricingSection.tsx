'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, ArrowUpRight } from 'lucide-react';

export const PricingSection: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      id: 'free',
      name: 'Free Starter',
      priceMonthly: 0,
      priceAnnual: 0,
      description: 'Explore conversational modeling and in-browser deliverables.',
      credits: '25 credits / mo',
      projects: '3 active projects',
      exports: 'Markdown, CSV & PDF',
      features: [
        '25 AI generation credits monthly',
        'In-browser deliverable studios',
        'Local What-If scenario modeling',
      ],
      cta: 'Start Free',
      popular: false,
    },
    {
      id: 'plus',
      name: 'Professional Plus',
      priceMonthly: 19,
      priceAnnual: 15,
      description: 'Deliver native Word, PowerPoint, and Excel work to teams.',
      credits: '300 credits / mo',
      projects: '15 active projects',
      exports: 'DOCX, PPTX, XLSX & PDF',
      features: [
        '300 AI generation credits monthly',
        'Full editable .docx, .pptx & .xlsx',
        'CSV ingestion & anomaly profiling',
        'Priority synthesis speed',
      ],
      cta: 'Upgrade to Plus',
      popular: true,
    },
    {
      id: 'pro',
      name: 'Executive Pro',
      priceMonthly: 49,
      priceAnnual: 39,
      description: 'Multi-project portfolio intelligence and vector architectures.',
      credits: '1,000 credits / mo',
      projects: '50 active projects',
      exports: 'All Office + Vector SVG',
      features: [
        '1,000 AI generation credits monthly',
        'Vector .svg & Mermaid exports',
        'Multi-step research & citations',
        'Extended spreadsheet model depth',
      ],
      cta: 'Choose Pro',
      popular: false,
    },
    {
      id: 'premium',
      name: 'Enterprise Premium',
      priceMonthly: 129,
      priceAnnual: 99,
      description: 'High-volume governance, custom templates, and SLAs.',
      credits: '3,500 credits / mo',
      projects: 'Unlimited projects',
      exports: 'All Formats + API Access',
      features: [
        '3,500 AI generation credits monthly',
        'Unlimited workspaces & projects',
        'Custom templates & schemas',
        'Isolated audit logging & SLA',
      ],
      cta: 'Start Enterprise',
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light-subtle/40 dark:bg-canvas-dark-subtle/40">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Editorial Header + Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 text-left">
          <div className="max-w-xl">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
              07 · Commercial Plans
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.06]">
              Transparent plans,{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                enforced server-side.
              </span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong self-start md:self-auto">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors isolate ${
                !isAnnual
                  ? 'text-white dark:text-ink-primary font-semibold'
                  : 'text-ink-secondary dark:text-ink-secondary-dark'
              }`}
            >
              {!isAnnual && (
                <motion.div
                  layoutId="pricingLedgerTogglePill"
                  className="absolute inset-0 bg-ink-primary dark:bg-ink-dark rounded-full z-0"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">Monthly</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1.5 isolate ${
                isAnnual
                  ? 'text-white dark:text-ink-primary font-semibold'
                  : 'text-ink-secondary dark:text-ink-secondary-dark'
              }`}
            >
              {isAnnual && (
                <motion.div
                  layoutId="pricingLedgerTogglePill"
                  className="absolute inset-0 bg-ink-primary dark:bg-ink-dark rounded-full z-0"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">Annual</span>
              <span className="relative z-10 text-[10px] font-mono text-brand-clay font-semibold">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Architectural Comparative Ledger (Joined Hairline Grid — No Floating Identical Boxes) */}
        <div className="rounded-[24px] border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-hairline-light dark:divide-hairline-dark text-left">
          {plans.map((p) => {
            const price = isAnnual ? p.priceAnnual : p.priceMonthly;
            return (
              <div
                key={p.id}
                className={`p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                  p.popular
                    ? 'bg-canvas-light-subtle/85 dark:bg-surface-dark-hover/90'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-base font-semibold text-ink-primary dark:text-ink-dark">
                      {p.name}
                    </h3>
                    {p.popular && (
                      <span className="text-[10px] font-mono uppercase tracking-wider text-brand-clay font-semibold">
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed min-h-[36px]">
                    {p.description}
                  </p>

                  <div className="my-5 flex items-baseline gap-1.5">
                    <motion.span
                      key={price}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className="font-display text-4xl font-semibold tracking-tight text-ink-primary dark:text-ink-dark font-tabular"
                    >
                      ${price}
                    </motion.span>
                    <span className="text-xs font-mono text-ink-muted">/ month</span>
                  </div>

                  <div className="py-3 border-t border-b border-hairline-light dark:border-hairline-dark font-mono text-[11px] space-y-1 text-ink-secondary dark:text-ink-secondary-dark mb-5">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Allowance</span>
                      <span className="text-ink-primary dark:text-ink-dark font-medium">{p.credits}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Projects</span>
                      <span className="text-ink-primary dark:text-ink-dark font-medium">{p.projects}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Exports</span>
                      <span className="text-ink-primary dark:text-ink-dark font-medium">{p.exports}</span>
                    </div>
                  </div>

                  <ul className="space-y-2 mb-8">
                    {p.features.map((feat, idx) => (
                      <li key={idx} className="text-xs flex items-start gap-2 text-ink-secondary dark:text-ink-secondary-dark leading-snug">
                        <Check className="w-3.5 h-3.5 text-brand-forest shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/workspace"
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all btn-tactile ${
                    p.popular
                      ? 'bg-brand-clay text-white hover:opacity-95'
                      : 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary'
                  }`}
                >
                  <span>{p.cta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
