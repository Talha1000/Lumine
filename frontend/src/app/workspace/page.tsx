'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { WorkspaceSidebar, WorkspaceTabId } from '../../components/navigation/WorkspaceSidebar';
import { WorkspaceHeader } from '../../components/navigation/WorkspaceHeader';
import { ConversationPane } from '../../components/workspace/ConversationPane';
import { ArtifactCanvas, ArtifactData } from '../../components/workspace/ArtifactCanvas';
import { SpatialCanvasView } from '../../components/workspace/SpatialCanvasView';
import { TemplateLauncherModal, WorkflowTemplate } from '../../components/workspace/TemplateLauncherModal';
import { CredentialsModal } from '../../components/workspace/CredentialsModal';
import { IndustryContext, INDUSTRIES } from '../../components/workspace/IndustrySelector';
import { DocumentStudio } from '../../components/tools/DocumentStudio';
import { PresentationStudio } from '../../components/tools/PresentationStudio';
import { SpreadsheetStudio } from '../../components/tools/SpreadsheetStudio';
import { DiagramStudio } from '../../components/tools/DiagramStudio';
import { SpreadsheetAnalyzer } from '../../components/tools/SpreadsheetAnalyzer';
import { BillingDashboard } from '../../components/workspace/BillingDashboard';
import { ProjectManager } from '../../components/workspace/ProjectManager';
import { MemoryManager } from '../../components/workspace/MemoryManager';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

const TAB_TITLES: Record<WorkspaceTabId, string> = {
  launcher: "AI Assistant",
  docs: "Document Studio",
  decks: "Presentation Creator",
  sheets: "Financial Modeler",
  diagrams: "Visual Architect",
  analyzer: "Data Analysis",
  tools: "Tool Catalog",
  projects: "Projects",
  memory: "Memory & Files",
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

  // Industry Intelligence Context State
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryContext>(INDUSTRIES[0]);

  // View Mode: 'split' (assistant primary) vs 'canvas' (spatial work board)
  const [viewMode, setViewMode] = useState<'split' | 'canvas'>('split');

  // Template & Credentials Modal State
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

  // Pending Prompt passed from URL (?prompt=...), Spatial Canvas, or Template Launcher
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  // Active Conversational Workspace State
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [activeArtifact, setActiveArtifact] = useState<ArtifactData | null>(null);
  const [isCanvasFullscreen, setIsCanvasFullscreen] = useState(false);
  const [isCanvasVisible, setIsCanvasVisible] = useState(false);

  // Check URL query parameters for tab and prompt
  useEffect(() => {
    const tabParam = searchParams.get('tab') as WorkspaceTabId;
    if (tabParam && TAB_TITLES[tabParam]) {
      setActiveTab(tabParam);
    }
    const promptParam = searchParams.get('prompt');
    if (promptParam && promptParam.trim()) {
      setActiveTab('launcher');
      setViewMode('split');
      setPendingPrompt(promptParam.trim());
    }
  }, [searchParams]);

  const handleSelectArtifact = async (artifactId: string) => {
    try {
      const data = await api.get<ArtifactData>(`/api/v1/artifacts/${artifactId}`);
      setActiveArtifact(data);
      setIsCanvasVisible(true);
    } catch (err) {
      console.error('Failed to load artifact:', err);
    }
  };

  const handleLaunchTemplate = (template: WorkflowTemplate) => {
    setActiveTab('launcher');
    setViewMode('split');
    setPendingPrompt(template.defaultPrompt);
  };

  return (
    <div className="h-screen bg-canvas-light dark:bg-canvas-dark text-ink-primary dark:text-ink-dark flex font-sans transition-colors overflow-hidden">
      
      {/* Sleek Workspace Navigation Sidebar */}
      <WorkspaceSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsMobileSidebarOpen(false);
        }}
        creditsRemaining={subscription?.credits_remaining ?? 25}
        monthlyCredits={subscription?.plan?.monthly_credits ?? 25}
        planName={subscription?.plan?.name ?? 'Starter'}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeProjectName={selectedProjectName}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Workspace Stage */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        <WorkspaceHeader
          currentStudioName={TAB_TITLES[activeTab]}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          selectedIndustryId={selectedIndustry.id}
          onSelectIndustry={(ind) => setSelectedIndustry(ind)}
          activeTab={activeTab}
          viewMode={viewMode}
          onToggleViewMode={(mode) => setViewMode(mode)}
          onOpenTemplates={() => setIsTemplateModalOpen(true)}
          onOpenCredentials={() => setIsCredentialsModalOpen(true)}
        />

        {/* Tab Route Switching */}
        {activeTab === 'launcher' ? (
          viewMode === 'canvas' ? (
            /* SPATIAL CANVAS VIEW: Connected Models, Assumptions, Visualizer, Deliverables */
            <SpatialCanvasView
              industryId={selectedIndustry.id}
              onOpenStudio={(tab) => setActiveTab(tab as WorkspaceTabId)}
              onSendToConversation={(prompt) => {
                if (prompt) setPendingPrompt(prompt);
                setViewMode('split');
              }}
              onSelectArtifact={(artId) => {
                setViewMode('split');
                handleSelectArtifact(artId);
              }}
            />
          ) : (
            /* CONVERSATIONAL ASSISTANT PRIMARY STAGE (Optional Slide-In Artifact Canvas) */
            <div className="flex-1 flex overflow-hidden relative">
              {/* Left / Centered Primary Assistant */}
              <div
                className={`transition-all duration-200 h-full flex flex-col ${
                  isCanvasFullscreen
                    ? 'hidden'
                    : activeArtifact && isCanvasVisible
                    ? 'w-full md:w-[52%] lg:w-[50%] shrink-0'
                    : 'w-full'
                }`}
              >
                <ConversationPane
                  conversationId={conversationId}
                  projectId={selectedProjectId}
                  industryName={selectedIndustry.shortName}
                  pendingPrompt={pendingPrompt}
                  onPendingPromptConsumed={() => setPendingPrompt(null)}
                  onConversationCreated={(id) => setConversationId(id)}
                  onArtifactCreated={(art) => {
                    setActiveArtifact(art);
                    setIsCanvasVisible(true);
                  }}
                  onSelectArtifact={handleSelectArtifact}
                  activeArtifactId={activeArtifact?.id}
                  onOpenCredentials={() => setIsCredentialsModalOpen(true)}
                />
              </div>

              {/* Right Pane: Interactive Artifact Canvas (slides open when active or fullscreen) */}
              {((activeArtifact && isCanvasVisible) || isCanvasFullscreen) && (
                <div
                  className={`transition-all duration-200 h-full flex flex-col bg-surface-white dark:bg-surface-dark ${
                    isCanvasFullscreen
                      ? 'w-full'
                      : 'fixed inset-0 z-50 md:static flex-1 min-w-0'
                  }`}
                >
                  <ArtifactCanvas
                    artifact={activeArtifact}
                    onClose={() => {
                      setIsCanvasVisible(false);
                      setIsCanvasFullscreen(false);
                    }}
                    onUpdateArtifact={(updated) => setActiveArtifact(updated)}
                    isFullscreen={isCanvasFullscreen}
                    onToggleFullscreen={() => setIsCanvasFullscreen(!isCanvasFullscreen)}
                  />
                </div>
              )}
            </div>
          )
        ) : (
          /* FOCUSED STUDIOS & MANAGEMENT TABS */
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto">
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

            {activeTab === 'memory' && (
              <MemoryManager projectId={selectedProjectId} />
            )}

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
        )}

      </div>

      {/* Global Template Launcher Modal */}
      <TemplateLauncherModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onLaunchTemplate={handleLaunchTemplate}
      />

      {/* Model Providers & API Keys Modal */}
      <CredentialsModal
        isOpen={isCredentialsModalOpen}
        onClose={() => setIsCredentialsModalOpen(false)}
      />

    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas-warm dark:bg-canvas-dark flex items-center justify-center text-xs text-ink-muted">
          Loading Workspace...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
