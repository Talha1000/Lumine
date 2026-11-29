'use client';

import React from 'react';
import Link from 'next/link';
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
  Home
} from 'lucide-react';

export type WorkspaceTabId = 'launcher' | 'docs' | 'decks' | 'sheets' | 'diagrams' | 'analyzer' | 'tools' | 'projects' | 'billing';

interface NavItem {
  id: WorkspaceTabId;
  label: string;
  icon: React.ReactNode;
}

interface WorkspaceSidebarProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  creditsRemaining: number;
  planName: string;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeProjectName?: string | null;
}

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({
  activeTab,
  onSelectTab,
  creditsRemaining,
  planName,
  isCollapsed,
  onToggleCollapse,
  activeProjectName,
}) => {
  const mainNav: NavItem[] = [
    { id: 'launcher', label: 'AI Workspace', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'docs', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'decks', label: 'Presentations', icon: <Presentation className="w-4 h-4" /> },
    { id: 'sheets', label: 'Financial Models', icon: <Table className="w-4 h-4" /> },
    { id: 'diagrams', label: 'Diagrams & Systems', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'analyzer', label: 'Data Analysis', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const secondaryNav: NavItem[] = [
    { id: 'projects', label: 'Projects & Files', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'billing', label: 'Plan & Usage', icon: <CreditCard className="w-4 h-4" /> },
  ];

  return (
    <aside
      className={`relative flex flex-col justify-between border-r border-neutral-200/70 dark:border-neutral-800/70 bg-white dark:bg-neutral-950 transition-all duration-200 z-30 shrink-0 ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Top Header & Brand */}
      <div>
        <div className="h-14 flex items-center justify-between px-3.5 border-b border-neutral-100 dark:border-neutral-800/60">
          <Link href="/" className="overflow-hidden flex items-center">
            <LumineLogo size={24} showWordmark={!isCollapsed} />
          </Link>
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors hidden sm:inline-flex"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            aria-label={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Bound Project Context Indicator (when selected) */}
        {!isCollapsed && activeProjectName && (
          <div className="px-3.5 py-2 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400 truncate">
            <span className="text-[10px] text-neutral-400 block font-normal">Active Project</span>
            <span className="font-medium text-neutral-900 dark:text-white truncate block">{activeProjectName}</span>
          </div>
        )}

        {/* Navigation List */}
        <div className="p-2 space-y-4 overflow-y-auto max-h-[calc(100vh-180px)]">
          {/* Main Studios */}
          <div className="space-y-0.5">
            {!isCollapsed && (
              <div className="px-2.5 py-1 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                Workspace
              </div>
            )}
            {mainNav.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-semibold shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <span className={`shrink-0 ${isActive ? 'text-white dark:text-neutral-950' : 'text-neutral-500 dark:text-neutral-400'}`}>
                    {item.icon}
                  </span>
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>

          {/* Secondary Nav */}
          <div className="space-y-0.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/60">
            {!isCollapsed && (
              <div className="px-2.5 py-1 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                Management
              </div>
            )}
            {secondaryNav.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-semibold shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <span className={`shrink-0 ${isActive ? 'text-white dark:text-neutral-950' : 'text-neutral-500 dark:text-neutral-400'}`}>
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
      <div className="p-3 border-t border-neutral-100 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-neutral-900/30">
        {!isCollapsed ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500 dark:text-neutral-400">Monthly Credits</span>
              <span className="font-medium text-neutral-900 dark:text-white">
                {creditsRemaining} / 25
              </span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-neutral-900 dark:bg-neutral-100 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (creditsRemaining / 25) * 100)}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex justify-center" title={`${creditsRemaining} credits remaining`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
        )}
      </div>
    </aside>
  );
};
