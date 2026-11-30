'use client';

import React from 'react';
import Link from 'next/link';
import { LumineLogo } from '../brand/LumineLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark text-ink-muted dark:text-neutral-400 text-xs py-16 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-hairline-light dark:border-hairline-dark">
          
          {/* Brand */}
          <div className="space-y-3.5 sm:col-span-2 md:col-span-1">
            <LumineLogo size={28} />
            <p className="text-xs text-ink-secondary dark:text-neutral-400 leading-relaxed max-w-xs font-normal">
              A spatial, interconnected business operating environment. Create financial models, presentation decks, executive documents, and system architectures with real file integrity.
            </p>
          </div>

          {/* Studios */}
          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5 tracking-tight">
              Deliverable Studios
            </span>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/workspace?tab=sheets" className="hover:text-brand-clay transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-forest" />
                  <span>Financial Modeler (.xlsx)</span>
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=decks" className="hover:text-brand-clay transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-ochre" />
                  <span>Presentation Creator (.pptx)</span>
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=docs" className="hover:text-brand-clay transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-azure" />
                  <span>Document Studio (.docx)</span>
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=diagrams" className="hover:text-brand-clay transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-clay" />
                  <span>Visual Architect (.svg)</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Workspace */}
          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5 tracking-tight">
              Operating System
            </span>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/workspace" className="hover:text-brand-clay transition-colors">
                  Spatial Workspace
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=projects" className="hover:text-brand-clay transition-colors">
                  Projects & Knowledge
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=billing" className="hover:text-brand-clay transition-colors">
                  Usage & Entitlements
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-brand-clay transition-colors">
                  Commercial Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Standards */}
          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5 tracking-tight">
              Enterprise Standards
            </span>
            <ul className="space-y-2.5 text-xs text-ink-secondary dark:text-neutral-400">
              <li>Natural Language Formulas</li>
              <li>Real Office OpenXML (.pptx, .xlsx, .docx)</li>
              <li>Strict Zero LLM Training Guarantee</li>
              <li>SEC EDGAR & FRED Grounded Citations</li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div>
            &copy; {new Date().getFullYear()} Lumine. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
              Security
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
