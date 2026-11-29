'use client';

import React from 'react';
import Link from 'next/link';
import { LumineLogo } from '../brand/LumineLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-neutral-200/60 dark:border-neutral-800/60 bg-white dark:bg-neutral-950 text-neutral-500 dark:text-neutral-400 text-xs py-14 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-neutral-200/60 dark:border-neutral-800/60">
          
          {/* Brand */}
          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <LumineLogo size={26} />
            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
              A quiet, intelligent business workspace for creating professional proposals, presentations, financial models, and diagrams.
            </p>
          </div>

          {/* Studios */}
          <div>
            <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 block mb-3">
              Deliverable Studios
            </span>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/workspace?tab=docs" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Document Studio (.docx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=decks" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Presentation Creator (.pptx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=sheets" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Financial Modeler (.xlsx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=diagrams" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Visual Architect (.svg)
                </Link>
              </li>
            </ul>
          </div>

          {/* Workspace */}
          <div>
            <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 block mb-3">
              Workspace
            </span>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/workspace" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Command Center
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=projects" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Projects & Files
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=billing" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Plan & Usage
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-neutral-900 dark:hover:text-white transition-colors">
                  Subscription Plans
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Trust */}
          <div>
            <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 block mb-3">
              Standards
            </span>
            <ul className="space-y-2 text-xs">
              <li className="text-neutral-500">
                Genuine File Formats
              </li>
              <li className="text-neutral-500">
                Zero Model Lock-in
              </li>
              <li className="text-neutral-500">
                SOC 2 & HIPAA Compliant Ready
              </li>
              <li className="text-neutral-500">
                Privacy-First Architecture
              </li>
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
