'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import {
  ArrowRight,
  Sparkles,
  FileText,
  Presentation,
  Table,
  GitBranch,
  ShieldCheck,
  Zap,
  CheckCircle,
  Download
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { t } = useI18n();

  // Active preview deliverable selector
  const [activePreview, setActivePreview] = useState<'doc' | 'deck' | 'sheet' | 'diagram'>('doc');

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-18 md:pb-28 border-b border-slate-200/80 dark:border-slate-800/80">
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Top Announcement Pill */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="font-mono uppercase tracking-wider text-[11px]">Lumine 2.0</span>
            <span>—</span>
            <span>The Enterprise Business Operating System</span>
          </div>
        </div>

        {/* Hero Editorial Header */}
        <div className="text-center max-w-4xl mx-auto mb-10">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.12]">
            One Intelligent Workspace.
            <br />
            <span className="text-blue-600 dark:text-blue-400">A World of Business Solutions.</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto font-sans">
            Orchestrate board-ready proposals, editable PowerPoint pitch decks, multi-sheet financial models, and system diagrams in seconds—with complete contextual continuity.
          </p>

          {/* Primary Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link href="/workspace">
              <Button size="lg" variant="primary" icon={<ArrowRight className="w-4 h-4 rtl:rotate-180" />}>
                Launch Executive Workspace
              </Button>
            </Link>
            <Link href="/workspace">
              <Button size="lg" variant="secondary" icon={<Sparkles className="w-4 h-4 text-blue-500" />}>
                Explore Interactive Demo
              </Button>
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Genuine .DOCX, .PPTX, .XLSX
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              10 Global Languages & RTL
            </span>
            <span>•</span>
            <span>Zero Third-Party Model Lock-in</span>
          </div>
        </div>

        {/* Live Interactive Deliverable Showcase Stage */}
        <div className="mt-12 max-w-5xl mx-auto">
          {/* Deliverable Selector Tabs */}
          <div className="flex items-center justify-center gap-2 mb-4 overflow-x-auto py-1">
            <button
              onClick={() => setActivePreview('doc')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activePreview === 'doc'
                  ? 'bg-blue-600 text-white shadow-subtle'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Executive Proposal (.DOCX)</span>
            </button>

            <button
              onClick={() => setActivePreview('deck')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activePreview === 'deck'
                  ? 'bg-blue-600 text-white shadow-subtle'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>Pitch Deck (.PPTX)</span>
            </button>

            <button
              onClick={() => setActivePreview('sheet')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activePreview === 'sheet'
                  ? 'bg-blue-600 text-white shadow-subtle'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Financial Model (.XLSX)</span>
            </button>

            <button
              onClick={() => setActivePreview('diagram')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activePreview === 'diagram'
                  ? 'bg-blue-600 text-white shadow-subtle'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>System Topology (.SVG)</span>
            </button>
          </div>

          {/* Morphing Deliverable Preview Card */}
          <div className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl shadow-studio overflow-hidden transition-all duration-300">
            {/* Top Window Bar */}
            <div className="h-11 px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between text-xs font-mono text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-400/80 inline-block" />
                <span className="ms-2 font-semibold text-slate-700 dark:text-slate-300">
                  Lumine Deliverable Engine // Live Vector Output
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success">Synthesizer Active</Badge>
                <Link href="/workspace">
                  <span className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">
                    Open in Studio
                  </span>
                </Link>
              </div>
            </div>

            {/* Stage Body */}
            <div className="p-6 sm:p-8 min-h-[380px] flex flex-col justify-center">
              {activePreview === 'doc' && (
                <div className="space-y-4 max-w-3xl mx-auto text-start">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-blue-600 dark:text-blue-400 tracking-wider">
                        Strategic Proposal Dossier
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                        Enterprise Global Logistics Transformation
                      </h3>
                    </div>
                    <Badge variant="info">DOCX / PDF READY</Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    This comprehensive initiative establishes an autonomous multi-hub routing network across EMEA and APAC, reducing supply chain latency by 38% and capturing $14.2M in annual operational efficiencies.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">CAPITAL EXPENDITURE</span>
                      <span className="text-base font-bold text-slate-900 dark:text-white">$2.4M Phased</span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">PROJECTED ROI</span>
                      <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">3.8x (24 Months)</span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 block">GOVERNANCE CADENCE</span>
                      <span className="text-base font-bold text-slate-900 dark:text-white">Bi-Weekly SteerCo</span>
                    </div>
                  </div>
                </div>
              )}

              {activePreview === 'deck' && (
                <div className="bg-slate-950 text-white rounded-xl p-6 sm:p-8 border border-slate-800 relative overflow-hidden text-start">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800 text-xs font-mono text-slate-400">
                    <span className="text-blue-400">SLIDE 01 OF 06 // SERIES A PITCH DECK</span>
                    <Badge variant="purple">VECTOR PPTX</Badge>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                    Market Opportunity: The $42B Fragmentation White Space
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-2 font-sans">
                    Legacy enterprise systems lose 24 hours of employee velocity every week across disconnected tool silos.
                  </p>
                  <div className="mt-5 p-4 bg-slate-900/90 rounded-lg border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span>87% of operators report critical loss of operational execution speed</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span>Single-pane platform consolidation is the #1 enterprise software priority</span>
                    </div>
                  </div>
                </div>
              )}

              {activePreview === 'sheet' && (
                <div className="space-y-4 text-start">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                        Pro Forma Financial Model
                      </span>
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                        3-Year Income Statement & Revenue Forecast
                      </h4>
                    </div>
                    <Badge variant="success">OPENPYXL .XLSX</Badge>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg font-mono text-xs">
                    <table className="w-full text-start">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        <tr>
                          <th className="p-2.5 text-start font-sans">Metric</th>
                          <th className="p-2.5 text-end">Year 1</th>
                          <th className="p-2.5 text-end">Year 2</th>
                          <th className="p-2.5 text-end">Year 3</th>
                          <th className="p-2.5 text-end font-sans">YoY Growth</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                        <tr>
                          <td className="p-2.5 font-sans font-medium">ARR Revenue</td>
                          <td className="p-2.5 text-end">$1,450,000</td>
                          <td className="p-2.5 text-end">$3,950,000</td>
                          <td className="p-2.5 text-end">$8,400,000</td>
                          <td className="p-2.5 text-end text-emerald-600">+112%</td>
                        </tr>
                        <tr className="bg-blue-50/50 dark:bg-blue-950/20 font-bold">
                          <td className="p-2.5 font-sans">Gross Profit (85%)</td>
                          <td className="p-2.5 text-end">$1,218,000</td>
                          <td className="p-2.5 text-end">$3,357,500</td>
                          <td className="p-2.5 text-end">$7,224,000</td>
                          <td className="p-2.5 text-end text-blue-600">+115%</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-sans font-medium">EBITDA Income</td>
                          <td className="p-2.5 text-end">$208,000</td>
                          <td className="p-2.5 text-end">$1,077,500</td>
                          <td className="p-2.5 text-end">$2,974,000</td>
                          <td className="p-2.5 text-end text-emerald-600">+176%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activePreview === 'diagram' && (
                <div className="bg-slate-950 text-slate-200 rounded-xl p-6 border border-slate-800 text-start font-mono text-xs">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-slate-400">
                    <span className="text-indigo-400">MERMAID GRAPH SPECIFICATION // ARCHITECTURE</span>
                    <Badge variant="purple">VECTOR AST</Badge>
                  </div>
                  <pre className="text-blue-300 whitespace-pre">
{`flowchart LR
    User([User Request]) --> Router{Task Classifier}
    Router -->|Document| DocGen[DOCX/PDF Synthesizer]
    Router -->|Slide Deck| PptxGen[PPTX Vector Engine]
    Router -->|Financials| XlsxGen[Openpyxl Ledger Engine]
    DocGen --> OutputVault[(Asset Vault)]
    PptxGen --> OutputVault
    XlsxGen --> OutputVault`}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
