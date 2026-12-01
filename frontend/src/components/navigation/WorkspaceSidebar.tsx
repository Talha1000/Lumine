'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LumineLogo } from '../brand/LumineLogo';
import {
  Sparkles,
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  FolderKanban,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Brain
} from 'lucide-react';

export type WorkspaceTabId = 'launcher' | 'docs' | 'decks' | 'sheets' | 'diagrams' | 'analyzer' | 'tools' | 'projects' | 'memory' | 'billing';

interface NavItem {
  id: WorkspaceTabId;
  label: string;
  icon: React.ReactNode;
}

interface WorkspaceSidebarProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  creditsRemaining: number;
  monthlyCredits?: number;
  planName: string;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeProjectName?: string | null;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({
  activeTab,
  onSelectTab,
  creditsRemaining,
  monthlyCredits = 25,
  planName,
  isCollapsed,
  onToggleCollapse,
  activeProjectName,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const mainNav: NavItem[] = [
    { id: 'launcher', label: 'AI Assistant', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'docs', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'decks', label: 'Presentations', icon: <Presentation className="w-4 h-4" /> },
    { id: 'sheets', label: 'Financial Models', icon: <Table className="w-4 h-4" /> },
    { id: 'diagrams', label: 'Diagrams & Systems', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'analyzer', label: 'Data Analysis', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const secondaryNav: NavItem[] = [
    { id: 'memory', label: 'Memory & Files', icon: <Brain className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'billing', label: 'Plan & Usage', icon: <CreditCard className="w-4 h-4" /> },
  ];

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 sm:hidden"
        />
      )}
      <aside
        className={`flex flex-col justify-between border-r border-hairline-light dark:border-hairline-dark bg-canvas-light dark:bg-canvas-dark transition-all duration-200 shrink-0 select-none ${
          isMobileOpen
            ? 'fixed inset-y-0 left-0 z-50 w-64 shadow-2xl sm:static sm:z-30'
            : 'hidden sm:flex relative z-30'
        } ${isCollapsed ? 'sm:w-[68px]' : 'sm:w-[240px]'}`}
      >
      {/* Top Header & Brand */}
      <div>
        <div className="h-14 flex items-center justify-between px-3.5 border-b border-hairline-light dark:border-hairline-dark">
          <Link href="/" className="overflow-hidden flex items-center">
            <LumineLogo size={24} showWordmark={!isCollapsed} />
          </Link>
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors hidden sm:inline-flex"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            aria-label={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Bound Project Context Indicator (when selected) */}
        {!isCollapsed && activeProjectName && (
          <div className="px-3.5 py-2 bg-canvas-warm/50 dark:bg-canvas-dark border-b border-hairline-light dark:border-hairline-dark text-xs text-ink-secondary dark:text-neutral-400 truncate">
            <span className="text-[10px] text-ink-muted block font-normal">Active Project</span>
            <span className="font-semibold text-ink-primary dark:text-ink-dark truncate block">{activeProjectName}</span>
          </div>
        )}

        {/* Navigation List */}
        <div className="p-2 space-y-4 overflow-y-auto max-h-[calc(100vh-180px)]">
          {/* Main Studios */}
          <div className="space-y-0.5">
            {!isCollapsed && (
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Workspace
              </div>
            )}
            {mainNav.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors z-10 ${
                    isActive
                      ? 'text-white dark:text-ink-primary font-semibold'
                      : 'text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarNavPill"
                      className="absolute inset-0 bg-ink-primary dark:bg-ink-dark rounded-xl shadow-xs -z-10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className={`shrink-0 ${isActive ? 'text-white dark:text-ink-primary' : 'text-ink-secondary dark:text-ink-secondary-dark'}`}>
                    {item.icon}
                  </span>
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>

          {/* Secondary Nav */}
          <div className="space-y-0.5 pt-2 border-t border-hairline-light dark:border-hairline-dark">
            {!isCollapsed && (
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Management
              </div>
            )}
            {secondaryNav.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors z-10 ${
                    isActive
                      ? 'text-white dark:text-neutral-900 font-semibold'
                      : 'text-ink-secondary dark:text-neutral-400 hover:text-ink-primary dark:hover:text-white hover:bg-canvas-warm dark:hover:bg-neutral-800/50'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarNavPill"
                      className="absolute inset-0 bg-neutral-900 dark:bg-white rounded-xl shadow-xs -z-10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className={`shrink-0 ${isActive ? 'text-white dark:text-neutral-900' : 'text-ink-muted'}`}>
                    {item.icon}
                  </span>
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Pinned Credit & Plan Meter */}
      <div className="p-3 border-t border-hairline-light dark:border-hairline-dark bg-canvas-warm/40 dark:bg-canvas-dark/40">
        {!isCollapsed ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted truncate">{planName} Credits</span>
              <span className="font-semibold text-ink-primary dark:text-ink-dark font-mono">
                {creditsRemaining} / {monthlyCredits}
              </span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <motion.div
                className="bg-brand-clay dark:bg-brand-ochre h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (creditsRemaining / Math.max(1, monthlyCredits)) * 100)}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>
        ) : (
          <div className="flex justify-center" title={`${creditsRemaining} / ${monthlyCredits} credits remaining`}>
            <span className="w-2 h-2 rounded-full bg-brand-forest animate-pulse" />
          </div>
        )}
      </div>
    </aside>
    </>
  );
};
