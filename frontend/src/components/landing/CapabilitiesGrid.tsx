'use client';

import React from 'react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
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
  CheckCircle
} from 'lucide-react';

export const CapabilitiesGrid: React.FC = () => {
  const { t } = useI18n();

  const capabilities = [
    {
      title: "Writing & Document Creation",
      badge: "DOCX / PDF",
      desc: "Business proposals, strategic plans, contracts, SOPs, and executive summaries with verified document formatting.",
      icon: <FileText className="w-5 h-5 text-blue-500" />,
      features: ["Native .DOCX & .PDF generation", "Pydantic structured sections", "Explicit legal disclaimer tags"]
    },
    {
      title: "Presentation Creation",
      badge: "PPTX Vector",
      desc: "Investor pitch decks, board presentations, and corporate reviews with editable slide shapes and speaker notes.",
      icon: <Presentation className="w-5 h-5 text-purple-500" />,
      features: ["Real python-pptx vector output", "Widescreen 16:9 layout hierarchy", "Embedded speaker notes"]
    },
    {
      title: "Data & Spreadsheet Analysis",
      badge: "XLSX Workbook",
      desc: "Pro forma financial projections, P&L models, and CSV anomaly ingestion with styled workbooks.",
      icon: <Table className="w-5 h-5 text-emerald-500" />,
      features: ["Multi-sheet openpyxl generation", "Currency formatting & bold totals", "Statistical distribution analysis"]
    },
    {
      title: "Charts, Diagrams & Visual Strategy",
      badge: "SVG / Mermaid",
      desc: "Process flowcharts, org trees, decision hierarchies, and microservices architecture blueprints.",
      icon: <GitBranch className="w-5 h-5 text-indigo-500" />,
      features: ["Vector Mermaid AST parsing", "Interactive canvas preview", "Downloadable source & SVG"]
    },
    {
      title: "Business & Market Research",
      badge: "Strategic Dossier",
      desc: "TAM/SAM/SOM market sizing, competitor SWOT matrices, and PESTLE frameworks grounded in verified facts.",
      icon: <Search className="w-5 h-5 text-amber-500" />,
      features: ["Verified factual groundings", "Structural competitor comparison", "Actionable recommendations"]
    },
    {
      title: "Marketing & Growth Campaigns",
      badge: "Growth Engine",
      desc: "Omnichannel campaign architectures, brand positioning frameworks, and social content calendars.",
      icon: <Target className="w-5 h-5 text-rose-500" />,
      features: ["Full-funnel campaign maps", "Persona targeting battlecards", "Multi-platform calendars"]
    },
    {
      title: "Finance & Accounting Support",
      badge: "Financial Models",
      desc: "Budget plans, cash-flow projections, break-even unit economics, and corporate valuation frameworks.",
      icon: <DollarSign className="w-5 h-5 text-teal-500" />,
      features: ["Unit economics calculations", "Scenario stress testing", "Clear assumptions declaration"]
    },
    {
      title: "Human Resources & Talent",
      badge: "HR Standards",
      desc: "Standardized role descriptions, structured interview rubrics, and employee onboarding manuals.",
      icon: <Users className="w-5 h-5 text-cyan-500" />,
      features: ["Non-discriminatory rubrics", "Competency scorecards", "Onboarding track checklists"]
    },
    {
      title: "Sales & Client Management",
      badge: "Revenue Ops",
      desc: "Sales proposals, objection-handling battlecards, client discovery cadences, and pitch decks.",
      icon: <Briefcase className="w-5 h-5 text-orange-500" />,
      features: ["High-impact pitch narratives", "Objection-handling scripts", "Client onboarding workflows"]
    },
    {
      title: "Project & Operations Management",
      badge: "Operations",
      desc: "Work breakdown structures (WBS), risk registers, RACI matrix templates, and process optimization plans.",
      icon: <Layers className="w-5 h-5 text-violet-500" />,
      features: ["Automated WBS breakdown", "Risk scoring matrices", "Resource allocation planning"]
    }
  ];

  return (
    <section id="solutions" className="py-20 md:py-28 border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 font-semibold">
            Comprehensive Organizational Coverage
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white mt-2">
            10 Domain Engines. One Integrated Operating System.
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            No fragmented single-purpose tools. Lumine brings executive-grade precision to every department.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {capabilities.map((cap, idx) => (
            <Card key={idx} className="p-6 flex flex-col justify-between hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-800">
                    {cap.icon}
                  </div>
                  <Badge variant="default">{cap.badge}</Badge>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {cap.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {cap.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                {cap.features.map((feat, fIdx) => (
                  <div key={fIdx} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <CheckCircle className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
