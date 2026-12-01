'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';

export const TrustFAQSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Are generated deliverables genuine editable files or static previews?',
      a: 'Every export from Lumine is a genuine OpenXML or vector office deliverable: editable PowerPoint (.pptx) decks with native shapes and speaker notes, Word (.docx) executive documents, PDF briefs, and Excel (.xlsx) workbooks with working structure.',
    },
    {
      q: 'How does Lumine isolate organizational data?',
      a: 'Workspaces, projects, and uploaded documents are stored per user account behind authenticated JWT boundaries. Your inputs are never exposed across accounts or used to train public foundation models.',
    },
    {
      q: 'Does Lumine work even without an external AI key?',
      a: 'Yes. Lumine pairs optional frontier Gemini streaming with a built-in deterministic business synthesis engine and Pandas statistical engine so structured deliverables and exports work immediately.',
    },
    {
      q: 'Can deliverables be edited directly before exporting?',
      a: 'Yes. Both the Split Engine artifact canvas and the dedicated Document, Presentation, Spreadsheet, and Diagram studios support inline editing and version snapshots prior to download.',
    },
    {
      q: 'Are financial projections or contract drafts legally binding?',
      a: 'No. Outputs include explicit disclaimers and are intended as executive working drafts that should be reviewed by qualified financial or legal counsel before execution.',
    },
  ];

  return (
    <section className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Asymmetric 2-Column Editorial Split (35% Sticky Left + 65% Hairline Accordion Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start text-left">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block">
              08 · Questions & Standards
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.08]">
              Clear answers on{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                files & trust.
              </span>
            </h2>

            <div className="pt-4 border-t border-hairline-light dark:border-hairline-dark space-y-2.5 text-xs text-ink-secondary dark:text-ink-secondary-dark">
              <div>• Zero training on workspace artifacts</div>
              <div>• Genuine .xlsx, .pptx, .docx, .pdf & .svg</div>
              <div>• Multi-version history inside every project</div>
            </div>
          </div>

          <div className="lg:col-span-8 border-t border-hairline-light dark:border-hairline-dark divide-y divide-hairline-light dark:divide-hairline-dark">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 text-left flex items-center justify-between gap-6 group"
                  >
                    <span className="text-sm sm:text-base font-medium text-ink-primary dark:text-ink-dark group-hover:text-brand-clay transition-colors">
                      {faq.q}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-ink-muted shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pr-8 text-xs sm:text-[13px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
