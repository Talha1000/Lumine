'use client';

import React from 'react';
import Link from 'next/link';
import { LumineLogo } from '../brand/LumineLogo';
import { Badge } from '../ui/Badge';
import {
  Sparkles,
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  Layers,
  FolderKanban,
  CreditCard,
  Zap,
  ChevronLeft,
  ChevronRight,
  Home
} from 'lucide-react';

export type WorkspaceTabId = 'launcher' | 'docs' | 'decks' | 'sheets' | 'diagrams' | 'analyzer' | 'tools' | 'projects' | 'billing';

interface NavItem {
  id: WorkspaceTabId;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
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
  const navigationGroups: NavGroup[] = [
    {
      group: "Operations",
      items: [
        { id: 'launcher' as WorkspaceTabId, label: 'Command Center', icon: <Sparkles className="w-4 h-4 text-blue-500" />, badge: 'AI Copilot' },
      ]
    },
    {
      group: "Deliverable Studios",
      items: [
        { id: 'docs' as WorkspaceTabId, label: 'Document Studio', icon: <FileText className="w-4 h-4 text-sky-500" />, badge: '.DOCX / .PDF' },
        { id: 'decks' as WorkspaceTabId, label: 'Presentation Creator', icon: <Presentation className="w-4 h-4 text-purple-500" />, badge: '.PPTX Vector' },
        { id: 'sheets' as WorkspaceTabId, label: 'Financial Modeler', icon: <Table className="w-4 h-4 text-emerald-500" />, badge: '.XLSX' },
        { id: 'diagrams' as WorkspaceTabId, label: 'Visual Architect', icon: <GitBranch className="w-4 h-4 text-indigo-500" />, badge: '.SVG Graph' },
        { id: 'analyzer' as WorkspaceTabId, label: 'Data Ingestion', icon: <BarChart3 className="w-4 h-4 text-amber-500" />, badge: 'CSV Analysis' },
      ]
    },
    {
      group: "Organization",
      items: [
        { id: 'tools' as WorkspaceTabId, label: '10-Domain Catalog', icon: <Layers className="w-4 h-4 text-slate-400" /> },
        { id: 'projects' as WorkspaceTabId, label: 'Projects & Files', icon: <FolderKanban className="w-4 h-4 text-slate-400" /> },
        { id: 'billing' as WorkspaceTabId, label: 'Plan & Billing', icon: <CreditCard className="w-4 h-4 text-slate-400" /> },
      ]
    }
  ];

  return (
    <aside
      className={`relative flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-all duration-300 z-30 shrink-0 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Header & Brand */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <Link href="/" className="overflow-hidden">
            <LumineLogo size={30} showWordmark={!isCollapsed} />
          </Link>
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors hidden sm:inline-flex"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4 rtl:rotate-180" /> : <ChevronLeft className="w-4 h-4 rtl:rotate-180" />}
          </button>
        </div>

        {/* Active Project Banner */}
        {!isCollapsed && activeProjectName && (
          <div className="px-4 py-2.5 bg-blue-50/50 dark:bg-blue-950/20 border-b border-blue-100 dark:border-blue-900/40 text-[11px] font-mono text-blue-700 dark:text-blue-300 truncate">
            <span className="text-slate-400 uppercase text-[9px] block">Bound Context:</span>
            <span className="font-semibold truncate">{activeProjectName}</span>
          </div>
        )}

        {/* Navigation Tree */}
        <div className="py-4 px-2 space-y-5 overflow-y-auto max-h-[calc(100vh-220px)]">
          {navigationGroups.map((grp, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {!isCollapsed && (
                <div className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-1.5">
                  {grp.group}
                </div>
              )}
              {grp.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-950 dark:hover:text-white'
                    }`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className={isActive ? 'text-white' : ''}>{item.icon}</span>
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </div>
                    {!isCollapsed && item.badge && !isActive && (
                      <span className="text-[9px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Pinned Credit & Account Meter */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>AI Credits</span>
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                {creditsRemaining}
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(15, (creditsRemaining / 25) * 100))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
              <span>{planName}</span>
              <button
                onClick={() => onSelectTab('billing')}
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                Upgrade
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onSelectTab('billing')}
            className="w-full flex justify-center p-1.5 text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            title={`${creditsRemaining} Credits Remaining (${planName})`}
          >
            <Zap className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
};
