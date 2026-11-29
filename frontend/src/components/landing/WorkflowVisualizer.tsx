'use client';

import React from 'react';
import { FileText, Presentation, Table, Target, ArrowRight } from 'lucide-react';

export const WorkflowVisualizer: React.FC = () => {
  const steps = [
    {
      step: "1",
      title: "Strategic Proposal",
      format: ".docx / .pdf",
      desc: "Outline your goals. Lumine drafts a comprehensive business proposal with market sizing and risk analysis.",
      icon: <FileText className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />
    },
    {
      step: "2",
      title: "Investor Pitch Deck",
      format: ".pptx",
      desc: "The proposal context flows directly into a 10-slide presentation with structured visual rhythm.",
      icon: <Presentation className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />
    },
    {
      step: "3",
      title: "Financial Model",
      format: ".xlsx",
      desc: "Projections and unit economics translate into an editable Excel workbook with linked formulas.",
      icon: <Table className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />
    },
    {
      step: "4",
      title: "Execution Roadmap",
      format: "Milestone Plan",
      desc: "Operational deliverables, team responsibilities, and timeline checkpoints keep execution aligned.",
      icon: <Target className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />
    }
  ];

  return (
    <section id="deliverables" className="py-20 md:py-28 border-t border-neutral-200/60 dark:border-neutral-800/60">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-neutral-900 dark:text-neutral-50 leading-tight">
            Connected deliverables. One coherent context.
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 font-normal leading-relaxed">
            Separate tools lose your context. In Lumine, your strategic proposal informs your pitch deck, which connects directly to your financial model.
          </p>
        </div>

        {/* 4 Connected Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((st, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-7 h-7 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium text-xs flex items-center justify-center">
                    {st.step}
                  </span>
                  <span className="text-[11px] text-neutral-500 font-medium">
                    {st.format}
                  </span>
                </div>

                <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-3">
                  {st.icon}
                </div>

                <h3 className="text-base font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                  {st.title}
                </h3>

                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal">
                  {st.desc}
                </p>
              </div>

              {idx < steps.length - 1 && (
                <div className="mt-6 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-400 flex items-center gap-1">
                  <span>Feeds next step</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
