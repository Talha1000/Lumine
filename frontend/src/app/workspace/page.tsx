'use client';

import React, { useState } from 'react';
import { Navbar } from '../../components/navigation/Navbar';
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
  Layers,
  FolderKanban,
  CreditCard,
  Send,
  Zap,
  BarChart3,
  Bot
} from 'lucide-react';

export default function WorkspacePage() {
  const { user, subscription } = useAuth();
  const { t, locale } = useI18n();

  const [activeTab, setActiveTab] = useState<'launcher' | 'docs' | 'decks' | 'sheets' | 'diagrams' | 'analyzer' | 'tools' | 'projects' | 'billing'>('launcher');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProjectName, setSelectedProjectName] = useState<string | null>(null);

  // Natural Language Intent Launcher State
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Workspace Subheader & Active Project Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase text-slate-500 tracking-wider">
                Lumine Executive Workspace
              </span>
              {selectedProjectName ? (
                <Badge variant="purple">Active: {selectedProjectName}</Badge>
              ) : (
                <Badge variant="default">All Projects</Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white mt-1">
              Intelligent Operations Center
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {subscription?.credits_remaining ?? 25}
              </span>
              <span className="text-slate-400">Credits Remaining</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setActiveTab('billing')}
              icon={<CreditCard className="w-3.5 h-3.5" />}
            >
              {subscription?.plan?.name || "Free Plan"}
            </Button>
          </div>
        </div>

        {/* Workspace Segmented Navigation Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-3 my-4 border-b border-slate-200 dark:border-slate-800 text-xs font-medium">
          <button
            onClick={() => setActiveTab('launcher')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'launcher'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Command Center</span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'docs'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Document Studio (.DOCX / .PDF)</span>
          </button>

          <button
            onClick={() => setActiveTab('decks')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'decks'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Presentation Creator (.PPTX)</span>
          </button>

          <button
            onClick={() => setActiveTab('sheets')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'sheets'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Financial Modeler (.XLSX)</span>
          </button>

          <button
            onClick={() => setActiveTab('diagrams')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'diagrams'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Diagram Architect (.SVG)</span>
          </button>

          <button
            onClick={() => setActiveTab('analyzer')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'analyzer'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Spreadsheet Ingestion</span>
          </button>

          <button
            onClick={() => setActiveTab('tools')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'tools'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tool Catalog</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md transition-all shrink-0 ${
              activeTab === 'projects'
                ? 'bg-blue-600 text-white font-semibold shadow-subtle'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Projects & Assets</span>
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="mt-6">
          {activeTab === 'launcher' && (
            <div className="space-y-6">
              {/* Natural Language Strategic Task Launcher */}
              <Card className="p-6 md:p-8 border-blue-500/30 dark:border-blue-500/30 bg-gradient-to-br from-white via-slate-50 to-blue-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/20">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 bg-blue-600 text-white rounded-lg">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                      Autonomous Business Task Orchestrator
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Describe your organizational requirement. The AI classifier maps context to the optimal tool framework.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleClassify} className="mt-6 space-y-4">
                  <div className="relative">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      rows={3}
                      className="w-full text-sm px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-24 shadow-inner"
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

                {/* Example Quick-Launch Prompts */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-mono">Quick Inquiries:</span>
                  <button
                    onClick={() => setPrompt("Draft an investor pitch deck with 6 slides for our B2B logistics AI platform")}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    Series A Pitch Deck
                  </button>
                  <button
                    onClick={() => setPrompt("Build a 3-year financial model with revenue forecast, COGS, and headcount budget")}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    3-Year Financial Model
                  </button>
                  <button
                    onClick={() => setPrompt("Synthesize a strategic enterprise business proposal with scope, benchmarks, and risk mitigation")}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    Strategic Business Proposal
                  </button>
                  <button
                    onClick={() => setPrompt("Create an operational flowchart of the enterprise customer onboarding lifecycle")}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    Operational Flowchart
                  </button>
                </div>

                {/* Task Classification Routing Card */}
                {classifyResult && (
                  <div className="mt-6 p-5 bg-white dark:bg-slate-900 border border-blue-500/40 rounded-xl shadow-card animate-in fade-in duration-200">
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
                      >
                        Proceed to {classifyResult.tool_category}
                      </Button>
                    </div>

                    <div className="my-3">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {classifyResult.suggested_title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {classifyResult.reasoning}
                      </p>
                    </div>
                  </div>
                )}
              </Card>

              {/* Tool Browser Embedded Preview */}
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
        </div>
      </main>
    </div>
  );
}
