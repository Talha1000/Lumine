'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { Check, ArrowRight } from 'lucide-react';

export const PricingSection: React.FC = () => {
  const { t } = useI18n();

  const plans = [
    {
      name: "Starter",
      price: "$0",
      period: "forever free",
      badge: "No Credit Card",
      credits: "25 Credits / mo",
      projects: "Up to 3 Projects",
      formats: "Markdown, CSV, PDF",
      features: [
        "25 AI Generation Credits / month",
        "Up to 3 Active Projects",
        "Basic Markdown, CSV, and PDF exports",
        "Access to standard business templates",
        "Community Support"
      ],
      cta: "Start Free",
      popular: false
    },
    {
      name: "Plus",
      price: "$19",
      period: "per month",
      badge: "Fast Growing",
      credits: "300 Credits / mo",
      projects: "Up to 15 Projects",
      formats: "All (DOCX, PPTX, XLSX, PDF)",
      features: [
        "300 AI Generation Credits / month",
        "Up to 15 Active Projects",
        "Editable PPTX, DOCX & XLSX exports",
        "Automated Spreadsheet & Financial Ingestion",
        "Enhanced execution speed",
        "Priority Email Support"
      ],
      cta: "Choose Plus",
      popular: false
    },
    {
      name: "Pro",
      price: "$49",
      period: "per month",
      badge: "Most Popular",
      credits: "1,000 Credits / mo",
      projects: "Up to 50 Projects",
      formats: "All Formats + Vector SVG",
      features: [
        "1,000 AI Generation Credits / month",
        "Up to 50 Active Projects",
        "Vector SVG Diagram export",
        "Cross-Tool Context Workflow chaining",
        "Gemini Pro deep research reasoning",
        "Dedicated Slack channel"
      ],
      cta: "Choose Pro",
      popular: true
    },
    {
      name: "Premium",
      price: "$129",
      period: "per month",
      badge: "Enterprise",
      credits: "3,500 Credits / mo",
      projects: "Unlimited Projects",
      formats: "All Formats + White-label",
      features: [
        "3,500 AI Generation Credits / month",
        "Unlimited Projects & Custom Workspaces",
        "White-label document & slide branding",
        "Custom corporate templates",
        "Enterprise SLA & dedicated account manager"
      ],
      cta: "Choose Premium",
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-20 md:py-28 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 font-semibold">
            Predictable Economics
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-2">
            {t.pricingTitle}
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            {t.pricingSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((pl, idx) => (
            <Card
              key={idx}
              className={`p-6 flex flex-col justify-between transition-all relative ${
                pl.popular
                  ? 'border-blue-600 dark:border-blue-500 shadow-elevated ring-2 ring-blue-500/20'
                  : 'hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {pl.name}
                  </h3>
                  <Badge variant={pl.popular ? "info" : "default"}>{pl.badge}</Badge>
                </div>

                <div className="my-5">
                  <span className="text-4xl font-extrabold text-slate-950 dark:text-white font-sans">
                    {pl.price}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ms-1 font-mono">
                    /{pl.period}
                  </span>
                </div>

                <div className="py-2.5 border-t border-b border-slate-100 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1 mb-5">
                  <div>• {pl.credits}</div>
                  <div>• {pl.projects}</div>
                  <div>• {pl.formats}</div>
                </div>

                <ul className="space-y-2.5 mb-6">
                  {pl.features.map((ft, fIdx) => (
                    <li key={fIdx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <span>{ft}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link href="/workspace">
                <Button
                  variant={pl.popular ? "primary" : "outline"}
                  className="w-full"
                >
                  {pl.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
