'use client';

import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { ShieldCheck, Lock, FileCheck, ChevronDown, ChevronUp } from 'lucide-react';

export const TrustFAQSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: "Are generated deliverables genuine editable files or static previews?",
      a: "Lumine synthesizes authentic vector-editable Microsoft PowerPoint (.pptx), Microsoft Word (.docx), and Microsoft Excel (.xlsx) files using deterministic backend synthesizers. When you export a deck or financial model, you receive native shapes, formulas, and editable text boxes—not image screenshots."
    },
    {
      q: "How does Lumine isolate my business documents and sensitive data?",
      a: "Every workspace is completely sandboxed. Project files, generated documents, and analytical inputs are isolated at the database and object storage layers. Your business inputs are never trained on by our models or exposed to other tenants."
    },
    {
      q: "Can I use Lumine if I don't have an external AI API key?",
      a: "Yes. Lumine includes a built-in deterministic demo engine that generates high-fidelity, structured business deliverables across all 10 supported languages without requiring a paid API key or third-party service."
    },
    {
      q: "Are AI-generated financial forecasts and contracts legally binding?",
      a: "No. All generated legal drafts and financial projections carry explicit notices and watermarks. They are designed as executive planning tools and frameworks, and must be reviewed by certified legal counsel or audited accounting professionals before binding execution."
    },
    {
      q: "Which international languages are natively supported?",
      a: "Lumine natively supports 10 global languages: English, Simplified Chinese, Spanish, Hindi, Arabic (with full right-to-left layout adaptation), French, Portuguese, Bengali, Japanese, and German. Both the interface and the generation targets support these locales."
    }
  ];

  return (
    <section className="py-20 md:py-28 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Security & Data Integrity Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
          <Card className="p-5">
            <ShieldCheck className="w-6 h-6 text-emerald-500 mb-2.5" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Data Isolation
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Multi-tenant architecture ensuring documents and workspace files are strictly isolated per user account.
            </p>
          </Card>

          <Card className="p-5">
            <Lock className="w-6 h-6 text-blue-500 mb-2.5" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Pydantic Strict Validation
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              All AI outputs pass strict JSON schema validation before synthesizers compile native office deliverables.
            </p>
          </Card>

          <Card className="p-5">
            <FileCheck className="w-6 h-6 text-purple-500 mb-2.5" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Transparent Grounding
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Explicit assumptions and disclaimer disclosures on all strategic models, financial projections, and draft agreements.
            </p>
          </Card>
        </div>

        {/* Frequently Asked Questions */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Clear answers regarding platform architecture, security, and file generation capabilities.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((f, idx) => (
              <div
                key={idx}
                className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-4 text-start font-semibold text-sm text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span>{f.q}</span>
                  {openFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {openFaq === idx && (
                  <div className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
