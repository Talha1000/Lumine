'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, FileCheck, ChevronDown, ChevronUp } from 'lucide-react';

export const TrustFAQSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: "Are generated deliverables genuine editable files or static previews?",
      a: "Every export from Lumine is a genuine, native office deliverable: editable Microsoft PowerPoint (.pptx) decks with native vector shapes and text frames, Microsoft Word (.docx) documents with clean typography hierarchy, and Microsoft Excel (.xlsx) workbooks with working formulas. You can open and edit them in Microsoft Office, Google Workspace, or Apple iWork immediately."
    },
    {
      q: "How does Lumine protect proprietary business information?",
      a: "Every workspace is sandboxed. Project documents, analytical inputs, and financial projections are strictly isolated per account. Your business data is never used to train public foundation models and is never exposed to other organizations."
    },
    {
      q: "Can I use Lumine without an external AI API key?",
      a: "Yes. Lumine includes a built-in deterministic generation engine that creates polished, high-fidelity business deliverables immediately without requiring you to configure or pay for third-party API keys."
    },
    {
      q: "Can I edit deliverables directly before downloading?",
      a: "Yes. Every deliverable studio—whether documents, presentations, spreadsheets, or diagrams—includes an in-line editing workspace. You can refine titles, bullet points, numbers, or section bodies in your browser before exporting."
    },
    {
      q: "Are financial projections and contract drafts legally binding?",
      a: "No. All generated deliverables carry explicit disclaimers. They are designed as executive working drafts and planning frameworks. They should be reviewed by certified legal counsel or financial advisors before formal execution."
    }
  ];

  return (
    <section className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Security & Reliability Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          <div className="p-6 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark hover:border-brand-clay/30 transition-all">
            <div className="w-8 h-8 rounded-lg bg-brand-clay/10 text-brand-clay flex items-center justify-center mb-4">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-ink-primary dark:text-ink-dark">
              Zero Model Training
            </h3>
            <p className="text-xs text-ink-muted dark:text-neutral-400 mt-2 leading-relaxed">
              Every workspace is sandboxed. Your proprietary models, documents, and inputs are never used to train public LLMs.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark hover:border-brand-clay/30 transition-all">
            <div className="w-8 h-8 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center mb-4">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-ink-primary dark:text-ink-dark">
              Native File Integrity
            </h3>
            <p className="text-xs text-ink-muted dark:text-neutral-400 mt-2 leading-relaxed">
              Real .xlsx with live calculation formulas, .docx with editorial typography, and 16:9 .pptx with vector shapes.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-canvas-warm/50 dark:bg-canvas-dark border border-hairline-light dark:border-hairline-dark hover:border-brand-clay/30 transition-all">
            <div className="w-8 h-8 rounded-lg bg-brand-azure/10 text-brand-azure flex items-center justify-center mb-4">
              <FileCheck className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-ink-primary dark:text-ink-dark">
              Deterministic + AI Hybrid
            </h3>
            <p className="text-xs text-ink-muted dark:text-neutral-400 mt-2 leading-relaxed">
              Instant generation with zero required third-party API configurations, backed by optional deep reasoning models.
            </p>
          </div>
        </div>

        {/* FAQ Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-hairline-light dark:border-hairline-dark bg-canvas-warm dark:bg-canvas-dark text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-4">
            Questions & Standards
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-ink-primary dark:text-ink-dark">
            Frequently asked questions
          </h2>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="border border-hairline-light dark:border-hairline-dark rounded-xl bg-canvas-warm/40 dark:bg-canvas-dark overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-start flex items-center justify-between text-sm font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-ink-muted shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-ink-secondary dark:text-neutral-400 leading-relaxed font-normal border-t border-hairline-light dark:border-hairline-dark pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
