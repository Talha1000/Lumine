'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { WorkspaceSidebar, WorkspaceTabId } from '../../components/navigation/WorkspaceSidebar';
import { WorkspaceHeader } from '../../components/navigation/WorkspaceHeader';
import { DocumentStudio } from '../../components/tools/DocumentStudio';
import { PresentationStudio } from '../../components/tools/PresentationStudio';
import { SpreadsheetStudio } from '../../components/tools/SpreadsheetStudio';
import { DiagramStudio } from '../../components/tools/DiagramStudio';
import { SpreadsheetAnalyzer } from '../../components/tools/SpreadsheetAnalyzer';
import { BillingDashboard } from '../../components/workspace/BillingDashboard';
import { ProjectManager } from '../../components/workspace/ProjectManager';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
  Loader2,
  FolderKanban
} from 'lucide-react';

const TAB_TITLES: Record<WorkspaceTabId, string> = {
  launcher: "Overview",
  docs: "Document Studio",
  decks: "Presentation Creator",
  sheets: "Financial Modeler",
  diagrams: "Visual Architect",
  analyzer: "Data Analysis",
  tools: "Tool Catalog",
  projects: "Projects & Files",
  billing: "Plan & Usage",
};

function WorkspaceContent() {
  const searchParams = useSearchParams();
  const { user, subscription } = useAuth();

  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('launcher');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProjectName, setSelectedProjectName] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Natural Language Task Dispatcher
  const [prompt, setPrompt] = useState('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [classifyResult, setClassifyResult] = useState<any | null>(null);

  // Check URL query parameters for tab or initial prompt
  useEffect(() => {
    const tabParam = searchParams.get('tab') as WorkspaceTabId;
    if (tabParam && TAB_TITLES[tabParam]) {
      setActiveTab(tabParam);
    }
    const initialPrompt = searchParams.get('prompt');
    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [searchParams]);

  const handleClassifyAndRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsClassifying(true);
    setClassifyResult(null);

    try {
      const res = await fetch('/api/v1/ai/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          target_language: 'en'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setClassifyResult(data);
        // Automatically route to the target studio based on detected intent
        const tool = data.recommended_tool;
        if (tool === 'presentation_creator') setActiveTab('decks');
        else if (tool === 'spreadsheet_modeler') setActiveTab('sheets');
        else if (tool === 'diagram_editor') setActiveTab('diagrams');
        else setActiveTab('docs');
      } else {
        // Fallback to docs
        setActiveTab('docs');
      }
    } catch (err) {
      console.error(err);
      setActiveTab('docs');
    } finally {
      setIsClassifying(false);
    }
  };

  const directQuickStarts = [
    {
      title: "Board-Level Strategic Plan",
      desc: "Comprehensive executive roadmap, market positioning, and milestones.",
      tab: 'docs' as WorkspaceTabId,
      icon: <FileText className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />,
      promptText: "Draft a comprehensive 2026 strategic plan with market analysis and executive milestones."
    },
    {
      title: "Series A Pitch Deck",
      desc: "10-slide investor presentation with market sizing and business model.",
      tab: 'decks' as WorkspaceTabId,
      icon: <Presentation className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />,
      promptText: "Create a 10-slide Series A pitch deck for a B2B SaaS platform with traction metrics."
    },
    {
      title: "3-Year Pro-Forma Forecast",
      desc: "Multi-sheet financial model covering revenue, OpEx, and cash flow.",
      tab: 'sheets' as WorkspaceTabId,
      icon: <Table className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />,
      promptText: "Build a 3-year financial model with revenue projections, OpEx headcount, and net profit."
    },
    {
      title: "System Architecture Map",
      desc: "Cloud infrastructure topology and event-driven microservices flow.",
      tab: 'diagrams' as WorkspaceTabId,
      icon: <GitBranch className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />,
      promptText: "Design a scalable microservices cloud architecture with API gateway and databases."
    }
  ];

  return (
    <div className="min-h-screen bg-neutral-50/50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex font-sans transition-colors overflow-hidden">
      
      {/* Sleek Workspace Navigation Sidebar */}
      <WorkspaceSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsMobileSidebarOpen(false);
        }}
        creditsRemaining={subscription?.credits_remaining ?? 25}
        planName={subscription?.plan?.name ?? 'Starter'}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeProjectName={selectedProjectName}
      />

      {/* Main Workspace Stage */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <WorkspaceHeader
          currentStudioName={TAB_TITLES[activeTab]}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto">
          
          {/* VIEW: Launcher / Home Overview */}
          {activeTab === 'launcher' && (
            <div className="space-y-12 py-4 sm:py-8">
              
              {/* Central Welcoming Section: "What would you like to get done?" */}
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-neutral-900 dark:text-neutral-50">
                  What would you like to get done?
                </h1>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 font-normal">
                  Describe your business task in plain words. Lumine prepares the deliverable and routes you to the focused editor.
                </p>
              </div>

              {/* Large Conversational Task Input Box */}
              <form onSubmit={handleClassifyAndRoute} className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 rounded-2xl shadow-sm hover:border-neutral-400 dark:hover:border-neutral-700 transition-all p-4 focus-within:ring-2 focus-within:ring-neutral-900 dark:focus-within:ring-white/20 focus-within:border-transparent">
                  <textarea
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. Draft an executive proposal for our enterprise client, or build a 10-slide pitch deck..."
                    className="w-full bg-transparent text-sm sm:text-base text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none resize-none leading-relaxed"
                  />

                  <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <span className="text-xs text-neutral-400">
                      Press enter or click start to begin
                    </span>
                    <button
                      type="submit"
                      disabled={isClassifying || !prompt.trim()}
                      className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40 shrink-0"
                    >
                      {isClassifying ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Routing...</span>
                        </>
                      ) : (
                        <>
                          <span>Start Working</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {/* Quick-Start Cards */}
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Or pick a focused studio:
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {directQuickStarts.map((qs, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setPrompt(qs.promptText);
                        setActiveTab(qs.tab);
                      }}
                      className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-700 text-start transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-3">
                          {qs.icon}
                        </div>
                        <h2 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {qs.title}
                        </h2>
                        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal">
                          {qs.desc}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                        <span>Open Studio</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* VIEW: Deliverable Studios */}
          {activeTab === 'docs' && (
            <DocumentStudio projectId={selectedProjectId ?? undefined} />
          )}

          {activeTab === 'decks' && (
            <PresentationStudio projectId={selectedProjectId ?? undefined} />
          )}

          {activeTab === 'sheets' && (
            <SpreadsheetStudio projectId={selectedProjectId ?? undefined} />
          )}

          {activeTab === 'diagrams' && (
            <DiagramStudio projectId={selectedProjectId ?? undefined} />
          )}

          {activeTab === 'analyzer' && (
            <SpreadsheetAnalyzer />
          )}

          {/* VIEW: Management */}
          {activeTab === 'projects' && (
            <ProjectManager
              onSelectProject={(id, name) => {
                setSelectedProjectId(id);
                setSelectedProjectName(name);
              }}
            />
          )}

          {activeTab === 'billing' && (
            <BillingDashboard />
          )}

        </main>
      </div>

    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center text-xs text-neutral-400">
          Loading Workspace...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
