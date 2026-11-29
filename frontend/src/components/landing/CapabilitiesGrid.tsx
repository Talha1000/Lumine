'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  Search,
  Target,
  DollarSign,
  Users,
  Briefcase,
  Layers,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export const CapabilitiesGrid: React.FC = () => {
  const pillars = [
    {
      pillar: "Strategy & Executive Governance",
      summary: "High-stakes corporate planning, RFP proposals, contract drafts, and verified research dossiers.",
      domains: [
        {
          name: "Document Studio",
          format: ".DOCX & .PDF",
          badgeVariant: "info" as const,
          desc: "Business plans, proposals, SOPs, and agreements with Pydantic schema validation and explicit legal disclosures.",
          icon: <FileText className="w-5 h-5 text-blue-500" />
        },
        {
          name: "Strategic Market Research",
          format: "Dossier",
          badgeVariant: "default" as const,
          desc: "TAM/SAM/SOM market sizing, competitor matrices, and SWOT/PESTLE frameworks grounded in verified data.",
          icon: <Search className="w-5 h-5 text-amber-500" />
        }
      ]
    },
    {
      pillar: "Capital & Financial Engine",
      summary: "Multi-year financial forecasts, OpEx budgets, unit economics models, and CSV anomaly ingestion.",
      domains: [
        {
          name: "Financial Modeler",
          format: ".XLSX",
          badgeVariant: "success" as const,
          desc: "Multi-worksheet pro forma ledgers, P&L statements, headcount budgets, and editable Excel models.",
          icon: <Table className="w-5 h-5 text-emerald-500" />
        },
        {
          name: "Spreadsheet Ingestion",
          format: "Data Audit",
          badgeVariant: "default" as const,
          desc: "Ingests raw transaction CSVs, flags statistical outliers, and recommends tactical directives.",
          icon: <DollarSign className="w-5 h-5 text-teal-500" />
        }
      ]
    },
    {
      pillar: "Visuals & Presentation Architecture",
      summary: "Board-level pitch decks with editable vector shapes and operational process flowcharts.",
      domains: [
        {
          name: "Presentation Creator",
          format: ".PPTX Vector",
          badgeVariant: "purple" as const,
          desc: "16:9 widescreen slide decks with structured typography, shapes, and embedded executive speaker notes.",
          icon: <Presentation className="w-5 h-5 text-purple-500" />
        },
        {
          name: "Visual System Architect",
          format: ".SVG / Mermaid",
          badgeVariant: "default" as const,
          desc: "Process flowcharts, org trees, and microservices architecture blueprints with interactive vector rendering.",
          icon: <GitBranch className="w-5 h-5 text-indigo-500" />
        }
      ]
    },
    {
      pillar: "Growth, Talent & Operations",
      summary: "End-to-end organizational enablement across marketing, human resources, and project workflows.",
      domains: [
        {
          name: "Omnichannel Growth Engine",
          format: "Campaign Plan",
          badgeVariant: "default" as const,
          desc: "Go-to-market strategies, persona battlecards, and promotional calendars aligned with project goals.",
          icon: <Target className="w-5 h-5 text-rose-500" />
        },
        {
          name: "Talent & Operations Framework",
          format: "WBS & SOPs",
          badgeVariant: "default" as const,
          desc: "Role descriptions, interview scorecards, RACI matrices, and operational risk registers.",
          icon: <Users className="w-5 h-5 text-cyan-500" />
        }
      ]
    }
  ];

  return (
    <section id="solutions" className="py-20 md:py-28 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 font-semibold">
            Institutional Coverage
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-2">
            The 10-Domain Enterprise Matrix
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            Engineered to replace fragmented single-purpose AI wrappers with a cohesive, professional suite.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((pil, idx) => (
            <Card key={idx} className="p-6 md:p-8 flex flex-col justify-between border-slate-200 dark:border-slate-800/90 shadow-card">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 font-bold">
                    Pillar {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">2 Specialized Engines</span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-3">
                  {pil.pillar}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {pil.summary}
                </p>

                {/* Sub-domain items */}
                <div className="mt-6 space-y-4">
                  {pil.domains.map((dom, dIdx) => (
                    <div
                      key={dIdx}
                      className="p-4 bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 rounded-lg hover:border-blue-500/40 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          {dom.icon}
                          <span className="font-semibold text-sm text-slate-900 dark:text-white">
                            {dom.name}
                          </span>
                        </div>
                        <Badge variant={dom.badgeVariant}>{dom.format}</Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {dom.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Full server-side synthesis
                </span>
                <Link href="/workspace">
                  <Button size="sm" variant="ghost" icon={<ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />} iconPosition="end">
                    Open in Studio
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
