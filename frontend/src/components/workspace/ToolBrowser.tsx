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
  ArrowRight
} from 'lucide-react';

interface ToolBrowserProps {
  onSelectTool: (toolId: string) => void;
}

export const ToolBrowser: React.FC<ToolBrowserProps> = ({ onSelectTool }) => {
  const { t } = useI18n();

  const categories = [
    {
      id: "docs",
      name: "Writing & Document Creation",
      icon: <FileText className="w-5 h-5 text-blue-500" />,
      description: "Business proposals, executive briefs, contracts, SOPs, job descriptions, and whitepapers with native DOCX & PDF.",
      badge: "DOCX / PDF",
      toolId: "document_studio"
    },
    {
      id: "presentations",
      name: "Presentation Creation",
      icon: <Presentation className="w-5 h-5 text-purple-500" />,
      description: "Investor pitch decks, board presentations, and sales overviews with editable PPTX vector layouts.",
      badge: "PPTX Vector",
      toolId: "presentation_studio"
    },
    {
      id: "data",
      name: "Data & Spreadsheet Analysis",
      icon: <Table className="w-5 h-5 text-emerald-500" />,
      description: "Financial modeling, P&L forecasts, CSV anomaly ingestion, and automated Excel workbooks.",
      badge: "XLSX / CSV",
      toolId: "spreadsheet_studio"
    },
    {
      id: "diagrams",
      name: "Charts, Diagrams & Visual Strategy",
      icon: <GitBranch className="w-5 h-5 text-indigo-500" />,
      description: "Flowcharts, org charts, decision trees, architecture maps, and system topologies.",
      badge: "SVG / Mermaid",
      toolId: "diagram_studio"
    },
    {
      id: "research",
      name: "Business & Market Research",
      icon: <Search className="w-5 h-5 text-amber-500" />,
      description: "Market sizing (TAM/SAM/SOM), competitor matrices, SWOT, and PESTLE analyses grounded in verified data.",
      badge: "Dossier",
      toolId: "document_studio"
    },
    {
      id: "marketing",
      name: "Marketing & Brand Growth",
      icon: <Target className="w-5 h-5 text-rose-500" />,
      description: "Go-to-market strategies, campaign funnels, positioning frameworks, and omnichannel content calendars.",
      badge: "Campaign Plan",
      toolId: "document_studio"
    },
    {
      id: "finance",
      name: "Finance & Accounting Support",
      icon: <DollarSign className="w-5 h-5 text-teal-500" />,
      description: "Budget plans, cash-flow projections, break-even unit economics, and corporate valuation frameworks.",
      badge: "Financial Engine",
      toolId: "spreadsheet_studio"
    },
    {
      id: "hr",
      name: "Human Resources & Talent",
      icon: <Users className="w-5 h-5 text-cyan-500" />,
      description: "Job descriptions, recruitment rubrics, performance review templates, and employee onboarding manuals.",
      badge: "HR Standards",
      toolId: "document_studio"
    },
    {
      id: "sales",
      name: "Sales & Customer Management",
      icon: <Briefcase className="w-5 h-5 text-orange-500" />,
      description: "Sales proposals, objection battlecards, client discovery cadences, and proposal slide decks.",
      badge: "Revenue Ops",
      toolId: "presentation_studio"
    },
    {
      id: "operations",
      name: "Project & Operations Management",
      icon: <Layers className="w-5 h-5 text-violet-500" />,
      description: "Work breakdown structures (WBS), risk registers, RACI matrix templates, and process optimization plans.",
      badge: "Operations",
      toolId: "diagram_studio"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Specialized Business Solution Engines
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover purpose-built AI tools across 10 organizational domains.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Card
            key={cat.id}
            onClick={() => onSelectTool(cat.toolId)}
            className="p-5 hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-800 group-hover:scale-105 transition-transform">
                  {cat.icon}
                </div>
                <Badge variant="default">{cat.badge}</Badge>
              </div>
              <h3 className="font-semibold text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1.5">
                {cat.description}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-blue-600 dark:text-blue-400">
              <span>Launch Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
