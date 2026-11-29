'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ArrowRight, FileText, Presentation, Table, Target, Share2 } from 'lucide-react';

export const WorkflowVisualizer: React.FC = () => {
  const steps = [
    {
      step: "01",
      title: "Strategic Business Plan",
      format: "DOCX / PDF",
      desc: "User outlines corporate thesis; Lumine synthesizes full plan with executive summary, market sizing, and risk governance.",
      icon: <FileText className="w-5 h-5 text-blue-500" />
    },
    {
      step: "02",
      title: "Board & Investor Pitch Deck",
      format: "PPTX Vector",
      desc: "Inherits plan context to generate a 6-to-10 slide presentation with structured layouts and embedded speaker notes.",
      icon: <Presentation className="w-5 h-5 text-purple-500" />
    },
    {
      step: "03",
      title: "Pro Forma Financial Model",
      format: "XLSX Workbook",
      desc: "Translates revenue assumptions into multi-sheet pro forma projections, P&L statements, and headcount budgets.",
      icon: <Table className="w-5 h-5 text-emerald-500" />
    },
    {
      step: "04",
      title: "Omnichannel Go-To-Market",
      format: "Campaign Calendar",
      desc: "Aligns marketing rollout schedules, messaging battlecards, and promotional cadences with project goals.",
      icon: <Target className="w-5 h-5 text-rose-500" />
    }
  ];

  return (
    <section id="workflows" className="py-20 md:py-28 bg-slate-50/60 dark:bg-slate-900/40 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 font-semibold">
            Contextual Continuity
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-2">
            Connected Workflows. Zero Context Fragmentation.
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            Isolated AI tools lose your business context. In Lumine, every deliverable feeds seamlessly into the next.
          </p>
        </div>

        {/* Multi-Step Flow Diagram Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {steps.map((st, idx) => (
            <div key={idx} className="relative flex flex-col">
              <Card className="p-6 h-full flex flex-col justify-between border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-subtle hover:border-blue-500/50 transition-all">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-2xl font-bold text-slate-300 dark:text-slate-700">
                      {st.step}
                    </span>
                    <Badge variant="default">{st.format}</Badge>
                  </div>
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg w-fit mb-3">
                    {st.icon}
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                    {st.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {st.desc}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Passes Context to Next Step</span>
                </div>
              </Card>

              {/* Connecting arrow indicator for desktop */}
              {idx < steps.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-blue-600 text-white items-center justify-center shadow-md">
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
