'use client';

import React from 'react';
import Link from 'next/link';
import { LumineLogo } from '../brand/LumineLogo';
import { useI18n } from '../../context/I18nContext';

export const Footer: React.FC = () => {
  const { t, locale } = useI18n();

  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-200 dark:border-slate-800">
          {/* Brand Col */}
          <div className="space-y-3">
            <LumineLogo size={32} />
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed max-w-xs">
              One platform. One intelligent business workspace. A world of business solutions.
            </p>
            <div className="text-[11px] font-mono text-slate-400">
              Active Locale: <span className="uppercase font-semibold text-blue-600 dark:text-blue-400">{locale}</span>
            </div>
          </div>

          {/* Solutions Column */}
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-slate-900 dark:text-white font-semibold block mb-3">
              Specialized Engines
            </span>
            <ul className="space-y-2">
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Document Studio (.DOCX / .PDF)</Link></li>
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Presentation Creator (.PPTX)</Link></li>
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Financial Modeler (.XLSX)</Link></li>
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Visual Architect (.SVG / Mermaid)</Link></li>
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Spreadsheet Analysis Ingestion</Link></li>
            </ul>
          </div>

          {/* Platform Column */}
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-slate-900 dark:text-white font-semibold block mb-3">
              Platform & Governance
            </span>
            <ul className="space-y-2">
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Workspace Command Center</Link></li>
              <li><Link href="/workspace" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Projects & Asset Vault</Link></li>
              <li><Link href="/#pricing" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Subscription Tiers</Link></li>
              <li><Link href="/#workflows" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Connected Workflows</Link></li>
            </ul>
          </div>

          {/* Legal / Disclaimers */}
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-slate-900 dark:text-white font-semibold block mb-3">
              Ethical Disclosure
            </span>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {t.disclaimerNote}
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            © {new Date().getFullYear()} Lumine Intelligent Business Systems. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono">10 Global Locales Enabled</span>
            <span>•</span>
            <span>RTL Layout Support</span>
            <span>•</span>
            <span>Production Grade</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
