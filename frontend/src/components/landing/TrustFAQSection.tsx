'use client';

import React from 'react';
import { Plus } from 'lucide-react';

export const TrustFAQSection: React.FC = () => {
  const faqs = [
    {
      q: 'Are generated deliverables real editable files or static previews?',
      a: 'Every download from Lumine is a real native file: editable PowerPoint (.pptx) decks with vector layouts and speaker notes, Word (.docx) executive documents, PDF briefs, and Excel (.xlsx) workbooks with structured sheets.',
    },
    {
      q: 'How is organizational workspace data isolated?',
      a: 'Workspaces, projects, and uploaded spreadsheets stay scoped to each authenticated account behind JWT access checks. Your files are not shared across tenants.',
    },
    {
      q: 'Does Lumine require an external AI API key to run?',
      a: 'No. Lumine supports streaming frontier Gemini synthesis when configured and automatically provides a deterministic structured engine and Pandas statistical engine so exports work immediately.',
    },
    {
      q: 'Can deliverables be edited inline before exporting?',
      a: 'Yes. Both the Split Engine artifact canvas and the dedicated Document, Presentation, Spreadsheet, and Diagram studios let you refine text, assumptions, or diagram source before downloading.',
    },
    {
      q: 'Are financial forecasts or contract drafts advisory or legally binding?',
      a: 'Outputs are structured executive working drafts accompanied by explicit assumptions and disclaimers, intended for qualified human review prior to execution.',
    },
  ];

  return (
    <section
      aria-labelledby="faq-heading"
      className="py-24 md:py-32 border-t border-hairline-light dark:border-hairline-dark"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start text-left">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <h2
              id="faq-heading"
              className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-ink-primary dark:text-ink-dark leading-[1.08]"
            >
              Questions &amp; standards.
            </h2>
            <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Practical details on file formats, workspace boundaries, and live version editing.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-hairline-light dark:divide-hairline-dark border-t border-b border-hairline-light dark:border-hairline-dark">
            {faqs.map((faq, idx) => (
              <details
                key={faq.q}
                open={idx === 0}
                className="lumine-faq group"
              >
                <summary className="py-5 flex items-center justify-between gap-6 text-sm sm:text-base font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay transition-colors">
                  <span>{faq.q}</span>
                  <span className="faq-marker text-ink-muted shrink-0" aria-hidden="true">
                    <Plus className="w-4 h-4" />
                  </span>
                </summary>
                <div className="pb-5 pr-8 text-xs sm:text-[13.5px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
