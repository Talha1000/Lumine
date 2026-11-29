'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { ArrowRight, Sparkles, FileText, Presentation, Table, GitBranch, Shield, Zap } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-200/80 dark:border-slate-800/80">
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center max-w-3xl mx-auto">
          {/* Release Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium mb-6">
            <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="font-mono uppercase tracking-wider text-[11px]">Lumine Enterprise 1.0</span>
            <span>—</span>
            <span>Multilingual AI Workspace</span>
          </div>

          {/* Editorial Display Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.15]">
            {t.heroHeadline}
          </h1>

          {/* Subheadline */}
          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-sans max-w-2xl mx-auto">
            {t.heroSubheadline}
          </p>

          {/* Action Call to Action */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link href="/workspace">
              <Button size="lg" variant="primary" icon={<ArrowRight className="w-4 h-4 rtl:rotate-180" />}>
                {t.ctaGetStarted}
              </Button>
            </Link>
            <Link href="/workspace">
              <Button size="lg" variant="outline" icon={<Sparkles className="w-4 h-4 text-blue-500" />}>
                {t.ctaTryDemo}
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              Real .DOCX, .PPTX, .XLSX
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              10 Global Languages & RTL
            </span>
            <span>•</span>
            <span>Zero Lock-in</span>
          </div>
        </div>

        {/* Realistic Product Workspace Showcase Mockup */}
        <div className="mt-14 relative max-w-5xl mx-auto">
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-4 sm:p-6 overflow-hidden">
            {/* Top Window Bar */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="ms-2 text-slate-300 font-semibold">Lumine Strategic Suite</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-blue-400 font-medium">Session: Series_A_Expansion_2027</span>
                <span className="px-2 py-0.5 bg-slate-800 rounded text-slate-300">Live Workspace</span>
              </div>
            </div>

            {/* Simulated Live Workspace Grid Preview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans">
              {/* Proposal Document Preview */}
              <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-lg text-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-blue-400 uppercase">Document Studio</span>
                  <Badge variant="info">.DOCX</Badge>
                </div>
                <h4 className="font-bold text-white text-sm mb-1.5">Executive Proposal</h4>
                <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3">
                  Systematic go-to-market plan outlining operational benchmarks, resource budgets, and 34% cost compression.
                </p>
                <div className="mt-3 pt-2 border-t border-slate-700 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>4 Sections</span>
                  <span className="text-emerald-400">Validated</span>
                </div>
              </div>

              {/* Pitch Deck Preview */}
              <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-lg text-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-purple-400 uppercase">Presentation</span>
                  <Badge variant="purple">.PPTX</Badge>
                </div>
                <h4 className="font-bold text-white text-sm mb-1.5">Investor Pitch Deck</h4>
                <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3">
                  6-slide high-stakes deck with unit economics, defensibility moats, and vector layout hierarchy.
                </p>
                <div className="mt-3 pt-2 border-t border-slate-700 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>6 Slides</span>
                  <span className="text-emerald-400">Vector Ready</span>
                </div>
              </div>

              {/* Financial Model Preview */}
              <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-lg text-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-emerald-400 uppercase">Financials</span>
                  <Badge variant="success">.XLSX</Badge>
                </div>
                <h4 className="font-bold text-white text-sm mb-1.5">3-Year Pro Forma</h4>
                <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3">
                  P&L revenue ramp to $10M ARR, 85% gross margins, and multi-departmental OpEx headcount budget.
                </p>
                <div className="mt-3 pt-2 border-t border-slate-700 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>2 Sheets</span>
                  <span className="text-emerald-400">Formulaic</span>
                </div>
              </div>

              {/* Architecture Diagram Preview */}
              <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-lg text-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-indigo-400 uppercase">Visual Diagram</span>
                  <Badge variant="default">.SVG</Badge>
                </div>
                <h4 className="font-bold text-white text-sm mb-1.5">System Architecture</h4>
                <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3">
                  Operational flowchart and multi-tenant isolation schematic rendered as vector Mermaid AST.
                </p>
                <div className="mt-3 pt-2 border-t border-slate-700 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Topology</span>
                  <span className="text-emerald-400">Mermaid AST</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
