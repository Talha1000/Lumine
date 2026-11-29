'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  FileText,
  Presentation,
  Table,
  GitBranch,
  Sparkles,
  CheckCircle2,
  Download
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  const router = useRouter();
  const [activePreview, setActivePreview] = useState<'doc' | 'deck' | 'sheet' | 'diagram'>('doc');
  const [promptInput, setPromptInput] = useState('');

  const handleLaunchWithPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (promptInput.trim()) {
      router.push(`/workspace?prompt=${encodeURIComponent(promptInput.trim())}`);
    } else {
      router.push('/workspace');
    }
  };

  const samplePrompts = [
    "Board-level strategic plan for 2026 expansion",
    "10-slide Seed pitch deck for fintech SaaS",
    "3-year cash flow forecast and unit economics",
    "Microservices cloud architecture diagram"
  ];

  return (
    <section className="relative pt-16 pb-20 md:pt-24 md:pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        
        {/* Main Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-[-0.035em] text-neutral-900 dark:text-neutral-50 leading-[1.12] max-w-3xl mx-auto">
          A calm workspace for everything your business creates.
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-lg sm:text-xl text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto font-normal leading-relaxed">
          From strategy proposals and investor decks to financial models and system architectures. Describe what you need, and Lumine crafts polished, editable deliverables in seconds.
        </p>

        {/* Central Conversational Input Box: "What would you like to get done?" */}
        <form onSubmit={handleLaunchWithPrompt} className="mt-10 max-w-2xl mx-auto">
          <div className="relative flex items-center bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 rounded-2xl shadow-sm hover:border-neutral-400 dark:hover:border-neutral-700 transition-all p-2 focus-within:ring-2 focus-within:ring-neutral-900 dark:focus-within:ring-white/20 focus-within:border-transparent">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="What would you like to create today? (e.g., Series A deck, financial model...)"
              className="flex-1 bg-transparent px-3.5 py-2.5 text-sm sm:text-base text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-sm font-medium transition-colors flex items-center gap-1.5 shrink-0"
            >
              <span>Create</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick-Start Prompt Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-neutral-600 dark:text-neutral-400 font-medium">Try:</span>
            {samplePrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPromptInput(prompt)}
                className="px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800/60 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </form>

        {/* Deliverable Switcher - Clean, tactile, purposeful */}
        <div className="mt-16 sm:mt-20">
          <div className="inline-flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl mb-6">
            <button
              onClick={() => setActivePreview('doc')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activePreview === 'doc'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Document (.docx)</span>
            </button>
            <button
              onClick={() => setActivePreview('deck')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activePreview === 'deck'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>Presentation (.pptx)</span>
            </button>
            <button
              onClick={() => setActivePreview('sheet')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activePreview === 'sheet'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Financial Model (.xlsx)</span>
            </button>
            <button
              onClick={() => setActivePreview('diagram')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activePreview === 'diagram'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Architecture (.svg)</span>
            </button>
          </div>

          {/* Genuine Deliverable Canvas Stage */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 rounded-2xl shadow-sm overflow-hidden text-start transition-all">
            {/* Stage Bar */}
            <div className="px-5 py-3 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-neutral-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  {activePreview === 'doc' && "Executive Strategic Proposal — Meridian Health"}
                  {activePreview === 'deck' && "Series A Investor Deck (10 Slides)"}
                  {activePreview === 'sheet' && "3-Year Pro-Forma Cash Flow & Unit Economics"}
                  {activePreview === 'diagram' && "Enterprise Multi-Tenant Infrastructure Topology"}
                </span>
              </div>
              <Link
                href="/workspace"
                className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1 font-medium transition-colors"
              >
                <span>Open in Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Deliverable Preview Content */}
            <div className="p-6 sm:p-8 min-h-[320px] flex items-center justify-center">
              {activePreview === 'doc' && (
                <div className="w-full max-w-2xl mx-auto space-y-4">
                  <div className="border-b border-neutral-100 dark:border-neutral-800 pb-3">
                    <span className="text-xs text-neutral-400 font-medium">STRATEGIC PROPOSAL</span>
                    <h3 className="text-xl font-medium text-neutral-900 dark:text-white mt-1">
                      Enterprise Healthcare Telemetry Architecture
                    </h3>
                  </div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    This document formalizes the deployment framework for real-time telemetry processing across Meridian Health's 42 clinical centers. The proposed topology establishes sub-50ms latency guarantees while maintaining HIPAA and SOC 2 Type II compliance standards.
                  </p>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                      <div className="text-xs text-neutral-500">Latency Target</div>
                      <div className="text-base font-medium text-neutral-900 dark:text-white mt-0.5">&lt; 50 ms</div>
                    </div>
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                      <div className="text-xs text-neutral-500">Compliance</div>
                      <div className="text-base font-medium text-neutral-900 dark:text-white mt-0.5">HIPAA / SOC 2</div>
                    </div>
                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                      <div className="text-xs text-neutral-500">Cost Reduction</div>
                      <div className="text-base font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">38% OpEx</div>
                    </div>
                  </div>
                </div>
              )}

              {activePreview === 'deck' && (
                <div className="w-full max-w-2xl mx-auto">
                  <div className="aspect-[16/9] rounded-xl bg-neutral-950 text-white p-6 sm:p-8 flex flex-col justify-between shadow-md">
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span>Lumine Capital Partners</span>
                      <span>Slide 03 / 10</span>
                    </div>
                    <div>
                      <span className="text-xs text-blue-400 font-medium">MARKET OPPORTUNITY</span>
                      <h4 className="text-2xl font-medium mt-1">The $42B Business Workspace Transition</h4>
                      <p className="text-xs text-neutral-400 mt-2 max-w-md leading-relaxed">
                        Legacy point solutions create fragmented document silos. Autonomous workspaces unify document generation, financial models, and presentations into one seamless flow.
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-neutral-800 text-xs">
                      <div>
                        <div className="text-neutral-500">TAM</div>
                        <div className="text-lg font-medium text-white">$42.8B</div>
                      </div>
                      <div>
                        <div className="text-neutral-500">CAGR</div>
                        <div className="text-lg font-medium text-blue-400">28.4%</div>
                      </div>
                      <div>
                        <div className="text-neutral-500">Adoption Target</div>
                        <div className="text-lg font-medium text-white">4.2M Users</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePreview === 'sheet' && (
                <div className="w-full max-w-2xl mx-auto overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                        <th className="py-2.5 text-start font-medium">Revenue Line</th>
                        <th className="py-2.5 text-end font-medium">Year 1</th>
                        <th className="py-2.5 text-end font-medium">Year 2</th>
                        <th className="py-2.5 text-end font-medium">Year 3</th>
                        <th className="py-2.5 text-end font-medium">Margin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60 font-sans">
                      <tr>
                        <td className="py-2 text-neutral-900 dark:text-neutral-100 font-medium">SaaS Subscription ARR</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">$1,450,000</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">$4,850,000</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">$12,400,000</td>
                        <td className="py-2 text-end text-emerald-600 dark:text-emerald-400 font-medium">84.2%</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-neutral-900 dark:text-neutral-100 font-medium">Enterprise Custom Solutions</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">$620,000</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">$1,940,000</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">$3,850,000</td>
                        <td className="py-2 text-end text-emerald-600 dark:text-emerald-400 font-medium">72.0%</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-neutral-900 dark:text-neutral-100 font-medium">Operating Expenses (OpEx)</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">($980,000)</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">($2,450,000)</td>
                        <td className="py-2 text-end text-neutral-700 dark:text-neutral-300">($5,100,000)</td>
                        <td className="py-2 text-end text-neutral-500">—</td>
                      </tr>
                      <tr className="font-medium bg-neutral-50/50 dark:bg-neutral-800/30">
                        <td className="py-2.5 text-neutral-900 dark:text-white">Net Operating Profit</td>
                        <td className="py-2.5 text-end text-neutral-900 dark:text-white">$1,090,000</td>
                        <td className="py-2.5 text-end text-neutral-900 dark:text-white">$4,340,000</td>
                        <td className="py-2.5 text-end text-neutral-900 dark:text-white">$11,150,000</td>
                        <td className="py-2.5 text-end text-emerald-600 dark:text-emerald-400 font-medium">68.6%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activePreview === 'diagram' && (
                <div className="w-full max-w-xl mx-auto py-2">
                  <svg viewBox="0 0 500 160" className="w-full h-auto">
                    {/* Connection Curves */}
                    <path d="M120 80 C 150 80, 160 50, 190 50" fill="none" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="2" />
                    <path d="M120 80 C 150 80, 160 110, 190 110" fill="none" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="2" />
                    <path d="M300 50 C 330 50, 340 80, 370 80" fill="none" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="2" />
                    <path d="M300 110 C 330 110, 340 80, 370 80" fill="none" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="2" />

                    {/* Nodes */}
                    <g transform="translate(10, 55)">
                      <rect width="110" height="50" rx="10" className="fill-neutral-900 dark:fill-white" />
                      <text x="55" y="25" textAnchor="middle" className="fill-white dark:fill-neutral-900 text-[11px] font-medium">Client Entry</text>
                      <text x="55" y="38" textAnchor="middle" className="fill-neutral-400 dark:fill-neutral-500 text-[9px]">REST / Edge API</text>
                    </g>

                    <g transform="translate(190, 25)">
                      <rect width="110" height="50" rx="10" className="fill-neutral-100 dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700" strokeWidth="1" />
                      <text x="55" y="25" textAnchor="middle" className="fill-neutral-900 dark:fill-white text-[11px] font-medium">Lumine Router</text>
                      <text x="55" y="38" textAnchor="middle" className="fill-neutral-500 text-[9px]">Intent Classifier</text>
                    </g>

                    <g transform="translate(190, 85)">
                      <rect width="110" height="50" rx="10" className="fill-neutral-100 dark:fill-neutral-800 stroke-neutral-200 dark:stroke-neutral-700" strokeWidth="1" />
                      <text x="55" y="25" textAnchor="middle" className="fill-neutral-900 dark:fill-white text-[11px] font-medium">Synthesis Engine</text>
                      <text x="55" y="38" textAnchor="middle" className="fill-neutral-500 text-[9px]">DOCX / PPTX / XLSX</text>
                    </g>

                    <g transform="translate(370, 55)">
                      <rect width="110" height="50" rx="10" className="fill-blue-600 dark:fill-blue-500" />
                      <text x="55" y="25" textAnchor="middle" className="fill-white text-[11px] font-medium">Artifact Vault</text>
                      <text x="55" y="38" textAnchor="middle" className="fill-blue-100 text-[9px]">Persistent Store</text>
                    </g>
                  </svg>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
