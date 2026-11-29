'use client';

import React from 'react';
import Link from 'next/link';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export const CapabilitiesGrid: React.FC = () => {
  const capabilities = [
    {
      icon: <FileText className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />,
      title: "Executive Documents & Proposals",
      tag: "DOCX & PDF",
      description: "Draft comprehensive strategic plans, client proposals, standard operating procedures, and agreements. Formatted with clear typography, structural hierarchy, and instant export to Microsoft Word and PDF.",
      examples: ["Business proposals", "Strategic plans", "Operating procedures", "Research dossiers"],
      actionPrompt: "Draft an enterprise RFP response for a cloud migration"
    },
    {
      icon: <Presentation className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />,
      title: "Presentations & Pitch Decks",
      tag: "PPTX Vector",
      description: "Build 16:9 widescreen presentation decks with slide structure, visual rhythm, and speaker notes. Fully editable in-browser and exported to genuine PowerPoint files.",
      examples: ["Investor pitch decks", "Board updates", "Product keynotes", "Sales presentations"],
      actionPrompt: "Generate a 10-slide Seed stage pitch deck for SaaS"
    },
    {
      icon: <Table className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />,
      title: "Financial Models & Forecasts",
      tag: "XLSX Workbook",
      description: "Generate multi-sheet financial pro-formas, operating budgets, revenue projections, and unit economics. Complete with tabular formulas and exported directly to Microsoft Excel.",
      examples: ["3-year cash flow projections", "Unit economics models", "Headcount budgets", "SaaS revenue forecasts"],
      actionPrompt: "Build a 3-year financial model with OpEx and headcount"
    },
    {
      icon: <GitBranch className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />,
      title: "System Architecture & Flowcharts",
      tag: "SVG & Mermaid",
      description: "Visualize cloud infrastructure, business processes, user journey flows, and microservices topologies with scalable vector graphics and zoomable canvas controls.",
      examples: ["Cloud architectures", "Process flowcharts", "Data pipeline topologies", "Org hierarchies"],
      actionPrompt: "Create a microservices event-driven architecture diagram"
    }
  ];

  return (
    <section id="capabilities" className="py-20 md:py-28 border-t border-neutral-200/60 dark:border-neutral-800/60">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-neutral-900 dark:text-neutral-50 leading-tight">
            Everything your business creates. In one place.
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 font-normal leading-relaxed">
            Lumine unifies document creation, presentation design, financial modeling, and system architecture into a quiet, coherent workflow.
          </p>
        </div>

        {/* 2x2 Clean Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {capabilities.map((cap, idx) => (
            <div
              key={idx}
              className="group p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                    {cap.icon}
                  </div>
                  <span className="text-xs font-medium text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-2.5 py-1 rounded-full">
                    {cap.tag}
                  </span>
                </div>

                <h3 className="text-xl font-medium text-neutral-900 dark:text-neutral-100">
                  {cap.title}
                </h3>

                <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal">
                  {cap.description}
                </p>

                {/* Example Pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cap.examples.map((ex, eIdx) => (
                    <span
                      key={eIdx}
                      className="text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800/40 px-2.5 py-0.5 rounded-md"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Link */}
              <div className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800/60 flex items-center justify-between">
                <Link
                  href={`/workspace?prompt=${encodeURIComponent(cap.actionPrompt)}`}
                  className="text-xs font-medium text-neutral-900 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 transition-colors"
                >
                  <span>Create in Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
