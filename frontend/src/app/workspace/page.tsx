'use client';

import React, { useState } from 'react';
import { WorkspaceSidebar, WorkspaceTabId } from '../../components/navigation/WorkspaceSidebar';
import { WorkspaceHeader } from '../../components/navigation/WorkspaceHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DocumentStudio } from '../../components/tools/DocumentStudio';
import { PresentationStudio } from '../../components/tools/PresentationStudio';
import { SpreadsheetStudio } from '../../components/tools/SpreadsheetStudio';
import { DiagramStudio } from '../../components/tools/DiagramStudio';
import { SpreadsheetAnalyzer } from '../../components/tools/SpreadsheetAnalyzer';
import { ToolBrowser } from '../../components/workspace/ToolBrowser';
import { BillingDashboard } from '../../components/workspace/BillingDashboard';
import { ProjectManager } from '../../components/workspace/ProjectManager';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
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
  Send,
  Zap,
  Bot,
  ArrowRight,
  FolderPlus
} from 'lucide-react';

const TAB_TITLES: Record<WorkspaceTabId, string> = {
  launcher: "AI Command Center & Task Dispatcher",
  docs: "Document Studio (.DOCX / .PDF)",
  decks: "Presentation Creator (.PPTX Vector)",
  sheets: "Financial Modeler (.XLSX)",
  diagrams: "Visual Diagram Architect (.SVG)",
  analyzer: "Spreadsheet Data Ingestion & Audit",
  tools: "10-Domain Enterprise Tool Catalog",
  projects: "Projects & Asset Storage Vault",
  billing: "Subscription & Entitlement Dashboard",
};

export default function WorkspacePage() {
  const { user, subscription } = useAuth();
  const { t, locale } = useI18n();

  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('launcher');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProjectName, setSelectedProjectName] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Natural Language Task Launcher
  const [prompt, setPrompt] = useState('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [classifyResult, setClassifyResult] = useState<any | null>(null);

  const handleClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsClassifying(true);
    setClassifyResult(null);
    try {
      const res = await fetch('/api/v1/ai/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          target_language: locale
        })
      });
      if (res.ok) {
        const data = await res.json();
        setClassifyResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsClassifying(false);
    }
  };

  const handleLaunchRecommendedTool = (tool: string) => {
    if (tool === 'presentation_creator') setActiveTab('decks');
    else if (tool === 'spreadsheet_modeler') setActiveTab('sheets');
    else if (tool === 'diagram_editor') setActiveTab('diagrams');
    else setActiveTab('docs');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex font-sans transition-colors overflow-hidden">
      {/* Collapsible Ergonomic Sidebar */}
      <WorkspaceSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsMobileSidebarOpen(false);
        }}
        creditsRemaining={subscription?.credits_remaining ?? 25}
        planName={subscription?.plan?.name || "Free Starter"}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeProjectName={selectedProjectName}
      />

      {/* Main Studio Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <WorkspaceHeader
          currentStudioName={TAB_TITLES[activeTab]}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Active Tab View */}
          {activeTab === 'launcher' && (
            <div className="space-y-6">
              {/* Natural Language Strategic Task Orchestrator */}
              <Card className="p-6 md:p-8 border-blue-500/30 dark:border-blue-500/30 bg-gradient-to-br from-white via-slate-50 to-blue-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/20 shadow-studio">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 bg-blue-600 text-white rounded-lg shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                      Autonomous Business Task Orchestrator
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Describe your organizational requirement in natural language. The router classifies intent and prepares the structured deliverable studio.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleClassify} className="mt-6 space-y-4">
                  <div className="relative">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      rows={3}
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 pr-28 shadow-inner font-sans leading-relaxed"
                      placeholder={t.aiAssistantPlaceholder}
                    />
                    <div className="absolute right-3 bottom-3">
                      <Button
                        type="submit"
                        size="sm"
                        isLoading={isClassifying}
                        icon={<Send className="w-3.5 h-3.5 rtl:rotate-180" />}
                      >
                        Dispatch Task
                      </Button>
                    </div>
                  </div>
                </form>

                {/* Quick Inquiry Buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">Direct Presets:</span>
                  <button
                    onClick={() => setPrompt("Draft an investor pitch deck with 6 slides for our B2B logistics AI platform")}
                    className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    Series A Pitch Deck (.PPTX)
                  </button>
                  <button
                    onClick={() => setPrompt("Build a 3-year financial model with revenue forecast, COGS, and headcount budget")}
                    className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    3-Year Financial Model (.XLSX)
                  </button>
                  <button
                    onClick={() => setPrompt("Synthesize a strategic enterprise business proposal with scope, benchmarks, and risk mitigation")}
                    className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    Strategic Business Plan (.DOCX)
                  </button>
                  <button
                    onClick={() => setPrompt("Create an operational flowchart of the enterprise customer onboarding lifecycle")}
                    className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    System Architecture (.SVG)
                  </button>
                </div>

                {/* Task Classification Outcome Card */}
                {classifyResult && (
                  <div className="mt-6 p-5 bg-white dark:bg-slate-900 border border-blue-500/40 rounded-xl shadow-card animate-in fade-in duration-200 text-start">
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Badge variant="info">CLASSIFICATION CONFIRMED</Badge>
                        <span className="text-xs font-mono text-slate-500">
                          Confidence: {(classifyResult.confidence_score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleLaunchRecommendedTool(classifyResult.recommended_tool)}
                        icon={<ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />}
                        iconPosition="end"
                      >
                        Proceed to {classifyResult.tool_category}
                      </Button>
                    </div>

                    <div className="my-3">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {classifyResult.suggested_title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {classifyResult.reasoning}
                      </p>
                    </div>
                  </div>
                )}
              </Card>

              {/* Embedded Tool Browser Matrix */}
              <ToolBrowser
                onSelectTool={(toolId) => {
                  if (toolId === 'presentation_studio') setActiveTab('decks');
                  else if (toolId === 'spreadsheet_studio') setActiveTab('sheets');
                  else if (toolId === 'diagram_studio') setActiveTab('diagrams');
                  else setActiveTab('docs');
                }}
              />
            </div>
          )}

          {activeTab === 'docs' && <DocumentStudio projectId={selectedProjectId || undefined} />}
          {activeTab === 'decks' && <PresentationStudio projectId={selectedProjectId || undefined} />}
          {activeTab === 'sheets' && <SpreadsheetStudio projectId={selectedProjectId || undefined} />}
          {activeTab === 'diagrams' && <DiagramStudio projectId={selectedProjectId || undefined} />}
          {activeTab === 'analyzer' && <SpreadsheetAnalyzer />}
          {activeTab === 'tools' && (
            <ToolBrowser
              onSelectTool={(toolId) => {
                if (toolId === 'presentation_studio') setActiveTab('decks');
                else if (toolId === 'spreadsheet_studio') setActiveTab('sheets');
                else if (toolId === 'diagram_studio') setActiveTab('diagrams');
                else setActiveTab('docs');
              }}
            />
          )}
          {activeTab === 'projects' && (
            <ProjectManager
              selectedProjectId={selectedProjectId}
              onSelectProject={(id, name) => {
                setSelectedProjectId(id);
                setSelectedProjectName(name);
              }}
            />
          )}
          {activeTab === 'billing' && <BillingDashboard />}
        </main>
      </div>
    </div>
  );
}
