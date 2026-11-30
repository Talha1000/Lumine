'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';

export const PricingSection: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      id: "free",
      name: "Free Starter",
      priceMonthly: 0,
      priceAnnual: 0,
      description: "For individuals exploring conversational modeling and basic deliverable creation.",
      credits: "25 credits / month",
      projects: "Up to 3 active projects",
      exports: "Markdown, CSV & PDF",
      features: [
        "25 AI Generation Credits / month",
        "Up to 3 Active Projects",
        "Basic Markdown, CSV, and PDF exports",
        "Standard financial & presentation templates",
        "Full local computation engine access"
      ],
      cta: "Get Started Free",
      popular: false,
    },
    {
      id: "plus",
      name: "Professional Plus",
      priceMonthly: 19,
      priceAnnual: 15,
      description: "For founders, analysts, and operators delivering client-grade models and decks.",
      credits: "300 credits / month",
      projects: "Up to 15 active projects",
      exports: "Full Office: DOCX, PPTX, XLSX, PDF",
      features: [
        "300 AI Generation Credits / month",
        "Up to 15 Active Projects",
        "Full Editable PPTX, DOCX & XLSX exports",
        "Automated Spreadsheet & Financial Ingestion",
        "Multi-scenario What-If formula levers",
        "Priority AI generation speed"
      ],
      cta: "Start with Plus",
      popular: true,
    },
    {
      id: "pro",
      name: "Executive Pro",
      priceMonthly: 49,
      priceAnnual: 39,
      description: "For leaders, partners, and consulting practices managing complex portfolio workflows.",
      credits: "1,000 credits / month",
      projects: "Up to 50 active projects",
      exports: "All Formats + Raw Vector SVG",
      features: [
        "1,000 AI Generation Credits / month",
        "Up to 50 Active Projects",
        "Vector SVG Architecture Diagram exports",
        "Cross-Tool Context Workflow chaining",
        "Deep research reasoning with verified citations",
        "Expanded multi-sheet model capacity"
      ],
      cta: "Upgrade to Pro",
      popular: false,
    },
    {
      id: "premium",
      name: "Enterprise Premium",
      priceMonthly: 129,
      priceAnnual: 99,
      description: "For corporate organizations demanding custom templates, team governance, and SLAs.",
      credits: "3,500 credits / month",
      projects: "Unlimited projects",
      exports: "All Formats + Full JSON API",
      features: [
        "3,500 AI Generation Credits / month",
        "Unlimited Projects & Custom Workspaces",
        "White-label document & slide branding",
        "Custom corporate templates & data schemas",
        "Enterprise SLA & dedicated account manager",
        "Cryptographic multi-tenant audit logs"
      ],
      cta: "Contact Enterprise",
      popular: false,
    }
  ];

  return (
    <section id="pricing" className="py-20 md:py-28 border-t border-hairline-light dark:border-hairline-dark bg-canvas-warm/30 dark:bg-canvas-dark/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="text-xs font-mono uppercase tracking-wider text-brand-clay font-semibold block mb-2">
            Transparent Commercial Access
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink-primary dark:text-ink-dark leading-tight">
            Predictable plans. Strict server-side entitlements.
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-ink-secondary dark:text-neutral-400 font-normal leading-relaxed">
            Start for free without a credit card. Scale seamlessly as your modeling and deliverable volume grows.
          </p>

          {/* Billing Interval Toggle with Sliding Pill */}
          <div className="mt-8 inline-flex items-center gap-1 p-1 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-xs relative">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`relative px-4 py-1.5 rounded-xl text-xs font-medium transition-colors isolate ${
                !isAnnual
                  ? 'text-white dark:text-neutral-950 font-semibold'
                  : 'text-ink-secondary dark:text-neutral-400 hover:text-ink-primary dark:hover:text-white'
              }`}
            >
              {!isAnnual && (
                <motion.div
                  layoutId="pricingIntervalActivePill"
                  className="absolute inset-0 bg-neutral-900 dark:bg-white rounded-xl shadow-xs z-0"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">Monthly Billing</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`relative px-4 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 isolate ${
                isAnnual
                  ? 'text-white dark:text-neutral-950 font-semibold'
                  : 'text-ink-secondary dark:text-neutral-400 hover:text-ink-primary dark:hover:text-white'
              }`}
            >
              {isAnnual && (
                <motion.div
                  layoutId="pricingIntervalActivePill"
                  className="absolute inset-0 bg-neutral-900 dark:bg-white rounded-xl shadow-xs z-0"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">Annual Billing</span>
              <span className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
                isAnnual
                  ? 'bg-emerald-500/30 text-white dark:text-emerald-900'
                  : 'bg-emerald-500/10 text-brand-forest'
              }`}>
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* 4 Tier Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch text-left">
          {plans.map((p) => {
            const price = isAnnual ? p.priceAnnual : p.priceMonthly;
            return (
              <motion.div
                key={p.id}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                  p.popular
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-spatial ring-2 ring-neutral-900 dark:ring-white'
                    : 'bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark border border-hairline-light dark:border-hairline-dark shadow-spatial'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-semibold">{p.name}</span>
                    {p.popular && (
                      <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-brand-clay text-white">
                        Recommended
                      </span>
                    )}
                  </div>

                  <p className={`text-xs leading-relaxed mb-4 ${p.popular ? 'text-neutral-300 dark:text-neutral-600' : 'text-ink-secondary dark:text-neutral-400'}`}>
                    {p.description}
                  </p>

                  <div className="my-4 flex items-baseline gap-1">
                    <motion.span
                      key={price}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-4xl font-semibold tracking-tight font-sans"
                    >
                      ${price}
                    </motion.span>
                    <span className={`text-xs font-mono ${p.popular ? 'text-neutral-300 dark:text-neutral-600' : 'text-ink-muted'}`}>
                      / month
                    </span>
                  </div>

                  <div className={`py-2.5 border-t border-b text-[11px] font-mono space-y-1 mb-5 ${
                    p.popular
                      ? 'border-neutral-800 dark:border-neutral-200 text-neutral-300 dark:text-neutral-700'
                      : 'border-hairline-light dark:border-hairline-dark text-ink-secondary dark:text-neutral-400'
                  }`}>
                    <div>• {p.credits}</div>
                    <div>• {p.projects}</div>
                    <div>• {p.exports}</div>
                  </div>

                  <ul className="space-y-2 mb-6">
                    {p.features.map((feat, idx) => (
                      <li key={idx} className="text-xs flex items-start gap-2 leading-relaxed">
                        <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${p.popular ? 'text-white dark:text-neutral-900' : 'text-brand-forest'}`} />
                        <span className={p.popular ? 'text-neutral-200 dark:text-neutral-800' : 'text-ink-secondary dark:text-neutral-300'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/workspace"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 btn-tactile ${
                    p.popular
                      ? 'bg-white hover:bg-neutral-100 text-neutral-900 dark:bg-neutral-900 dark:hover:bg-neutral-800 dark:text-white shadow-xs'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 shadow-xs'
                  }`}
                >
                  <span>{p.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
