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
    <section className="py-20 md:py-28 border-t border-neutral-200/60 dark:border-neutral-800/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Security & Reliability Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80">
            <ShieldCheck className="w-5 h-5 text-neutral-800 dark:text-neutral-200 mb-3" />
            <h3 className="font-medium text-sm text-neutral-900 dark:text-white">
              Data Privacy & Isolation
            </h3>
            <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed font-normal">
              Your business data and documents are isolated per account and never trained on.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80">
            <Lock className="w-5 h-5 text-neutral-800 dark:text-neutral-200 mb-3" />
            <h3 className="font-medium text-sm text-neutral-900 dark:text-white">
              Genuine Office Formats
            </h3>
            <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed font-normal">
              Native Word, PowerPoint, and Excel files with editable shapes, formulas, and styles.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80">
            <FileCheck className="w-5 h-5 text-neutral-800 dark:text-neutral-200 mb-3" />
            <h3 className="font-medium text-sm text-neutral-900 dark:text-white">
              Deterministic & Fast
            </h3>
            <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed font-normal">
              Instant generation with zero required third-party API configurations or waitlists.
            </p>
          </div>
        </div>

        {/* FAQ Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-neutral-900 dark:text-neutral-50">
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
                className="border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl bg-white dark:bg-neutral-900 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-start flex items-center justify-between text-sm font-medium text-neutral-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-neutral-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal border-t border-neutral-100 dark:border-neutral-800 pt-3">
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
