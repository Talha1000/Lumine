'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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
      allowance: '25 credits / mo · 3 projects',
      features: [
        'In-browser deliverable studios',
        'Local interactive What-If modeling',
        'Markdown, CSV & PDF exports',
      ],
      cta: 'Start free',
      featured: false,
    },
    {
      id: 'plus',
      name: 'Professional Plus',
      priceMonthly: 19,
      priceAnnual: 15,
      description: 'Deliver editable Word, PowerPoint, and Excel work to teams.',
      allowance: '300 credits / mo · 15 projects',
      features: [
        'Editable .docx, .pptx & .xlsx exports',
        'CSV ingestion & anomaly profiling',
        'Priority synthesis speed',
      ],
      cta: 'Upgrade to Plus',
      featured: true,
    },
    {
      id: 'pro',
      name: 'Executive Pro',
      priceMonthly: 49,
      priceAnnual: 39,
      description: 'Multi-project portfolio intelligence and vector systems.',
      allowance: '1,000 credits / mo · 50 projects',
      features: [
        'Vector .svg & Mermaid exports',
        'Multi-step research & citations',
        'Extended multi-tab spreadsheet depth',
      ],
      cta: 'Choose Pro',
      featured: false,
    },
    {
      id: 'premium',
      name: 'Enterprise Premium',
      priceMonthly: 129,
      priceAnnual: 99,
      description: 'High-volume governance, custom templates, and SLAs.',
      allowance: '3,500 credits / mo · Unlimited projects',
      features: [
        'Unlimited workspaces & projects',
        'Custom templates & schemas',
        'Isolated audit logging & SLA',
      ],
      cta: 'Start Enterprise',
      featured: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 text-left">
          <div className="max-w-lg">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.035em] text-ink-primary dark:text-ink-dark leading-[1.08]">
              Simple plans for teams of every size.
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-ink-secondary dark:text-ink-secondary-dark">
              Start free with real in-browser studios and upgrade only when your team scales.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-full bg-canvas-light-subtle dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark self-start">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                !isAnnual
                  ? 'bg-surface-white dark:bg-surface-dark-elevated text-ink-primary dark:text-ink-dark shadow-xs'
                  : 'text-ink-secondary dark:text-ink-secondary-dark'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                isAnnual
                  ? 'bg-surface-white dark:bg-surface-dark-elevated text-ink-primary dark:text-ink-dark shadow-xs'
                  : 'text-ink-secondary dark:text-ink-secondary-dark'
              }`}
            >
              Annual · Save 20%
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
          {plans.map((plan) => {
            const price = isAnnual ? plan.priceAnnual : plan.priceMonthly;
            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                  plan.featured
                    ? 'bg-surface-white dark:bg-surface-dark-elevated border-2 border-ink-primary dark:border-ink-dark shadow-float'
                    : 'bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-ink-primary dark:text-ink-dark whitespace-nowrap">
                      {plan.name}
                    </h3>
                    {plan.featured && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-canvas-light-subtle dark:bg-canvas-dark text-ink-primary dark:text-ink-dark whitespace-nowrap shrink-0">
                        Popular
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed min-h-[2.4rem]">
                    {plan.description}
                  </p>

                  <div className="mt-6 pb-5 border-b border-hairline-light dark:border-hairline-dark">
                    <div className="flex items-baseline gap-1 font-tabular">
                      <span className="text-3xl font-display font-semibold text-ink-primary dark:text-ink-dark">
                        ${price}
                      </span>
                      <span className="text-xs text-ink-muted">/ month</span>
                    </div>
                    <div className="mt-1.5 text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
                      {plan.allowance}
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-xs text-ink-secondary dark:text-ink-secondary-dark">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-forest shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/workspace?tab=billing"
                  className={`mt-7 w-full py-2.5 px-4 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 btn-tactile ${
                    plan.featured
                      ? 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary'
                      : 'border border-hairline-light-strong dark:border-hairline-dark-strong text-ink-primary dark:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated'
                  }`}
                >
                  <span>{plan.cta}</span>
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
