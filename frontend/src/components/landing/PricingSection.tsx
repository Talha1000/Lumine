'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';

export const PricingSection: React.FC = () => {
  const plans = [
    {
      name: "Starter",
      price: "$0",
      period: "forever free",
      description: "Ideal for exploring Lumine and generating initial documents and pitch decks.",
      credits: "25 credits / month",
      features: [
        "25 deliverable credits every month",
        "Up to 3 active projects",
        "Export to Word (.docx) and PDF",
        "Full access to presentation and financial studios",
        "Deterministic local generation engine"
      ],
      cta: "Get Started Free",
      popular: false,
    },
    {
      name: "Professional",
      price: "$29",
      period: "per month",
      description: "For founders, consultants, and teams who produce client-facing deliverables regularly.",
      credits: "500 credits / month",
      features: [
        "500 deliverable credits every month",
        "Unlimited active projects",
        "All exports: DOCX, PPTX, XLSX, SVG, and PDF",
        "In-line deliverable editing & customization",
        "Automated spreadsheet analysis & KPI extraction",
        "Priority AI generation speed"
      ],
      cta: "Start with Professional",
      popular: true,
    },
    {
      name: "Organization",
      price: "$79",
      period: "per month",
      description: "For corporate departments and consulting practices requiring deep volume and custom workflows.",
      credits: "2,000 credits / month",
      features: [
        "2,000 deliverable credits every month",
        "Unlimited projects & team workspaces",
        "Advanced multi-sheet financial modeling",
        "High-resolution vector architecture diagrams",
        "Dedicated workspace support",
        "Custom template integration"
      ],
      cta: "Start with Organization",
      popular: false,
    }
  ];

  return (
    <section id="pricing" className="py-20 md:py-28 border-t border-neutral-200/60 dark:border-neutral-800/60">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-neutral-900 dark:text-neutral-50 leading-tight">
            Simple, honest pricing.
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 font-normal leading-relaxed">
            Start for free without a credit card. Upgrade when you need more volume.
          </p>
        </div>

        {/* 3 Tier Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {plans.map((p, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                p.popular
                  ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 shadow-md ring-1 ring-neutral-900/10 dark:ring-white/20'
                  : 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border border-neutral-200/80 dark:border-neutral-800/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-base font-medium">{p.name}</span>
                  {p.popular && (
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-blue-500 text-white dark:bg-blue-600">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-medium tracking-tight">{p.price}</span>
                  <span className={`text-xs ${p.popular ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500'}`}>
                    /{p.period}
                  </span>
                </div>

                <p className={`mt-3 text-xs leading-relaxed ${p.popular ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-600 dark:text-neutral-400'}`}>
                  {p.description}
                </p>

                <div className={`mt-6 pt-6 border-t ${p.popular ? 'border-neutral-800 dark:border-neutral-200' : 'border-neutral-100 dark:border-neutral-800'} space-y-3`}>
                  <div className={`text-xs font-semibold ${p.popular ? 'text-neutral-200 dark:text-neutral-800' : 'text-neutral-700 dark:text-neutral-300'}`}>
                    {p.credits}
                  </div>
                  {p.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs">
                      <Check className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${p.popular ? 'text-blue-400 dark:text-blue-600' : 'text-neutral-500'}`} />
                      <span className={p.popular ? 'text-neutral-300 dark:text-neutral-700' : 'text-neutral-600 dark:text-neutral-400'}>
                        {feat}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-4">
                <Link
                  href="/workspace"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-medium text-center flex items-center justify-center gap-1.5 transition-colors ${
                    p.popular
                      ? 'bg-white text-neutral-900 hover:bg-neutral-100 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800'
                      : 'bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200'
                  }`}
                >
                  <span>{p.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
