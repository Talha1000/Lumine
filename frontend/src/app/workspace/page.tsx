'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { WorkspaceSidebar, WorkspaceTabId } from '../../components/navigation/WorkspaceSidebar';
import { WorkspaceHeader } from '../../components/navigation/WorkspaceHeader';
import { ConversationPane } from '../../components/workspace/ConversationPane';
import { ArtifactCanvas, ArtifactData } from '../../components/workspace/ArtifactCanvas';
import { DocumentStudio } from '../../components/tools/DocumentStudio';
import { PresentationStudio } from '../../components/tools/PresentationStudio';
import { SpreadsheetStudio } from '../../components/tools/SpreadsheetStudio';
import { DiagramStudio } from '../../components/tools/DiagramStudio';
import { SpreadsheetAnalyzer } from '../../components/tools/SpreadsheetAnalyzer';
import { BillingDashboard } from '../../components/workspace/BillingDashboard';
import { ProjectManager } from '../../components/workspace/ProjectManager';
import { useAuth } from '../../context/AuthContext';

const TAB_TITLES: Record<WorkspaceTabId, string> = {
  launcher: "AI Workspace",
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

  // Active Conversational Workspace State
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [activeArtifact, setActiveArtifact] = useState<ArtifactData | null>(null);
  const [isCanvasFullscreen, setIsCanvasFullscreen] = useState(false);
  const [isCanvasVisible, setIsCanvasVisible] = useState(true);

  // Check URL query parameters for tab
  useEffect(() => {
    const tabParam = searchParams.get('tab') as WorkspaceTabId;
    if (tabParam && TAB_TITLES[tabParam]) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleSelectArtifact = async (artifactId: string) => {
    try {
      const res = await fetch(`/api/v1/artifacts/${artifactId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveArtifact(data);
        setIsCanvasVisible(true);
      }
    } catch (err) {
      console.error('Failed to load artifact:', err);
    }
  };

  return (
    <div className="h-screen bg-neutral-50/50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex font-sans transition-colors overflow-hidden">
      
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
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <WorkspaceHeader
          currentStudioName={TAB_TITLES[activeTab]}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        {/* Tab Route Switching */}
        {activeTab === 'launcher' ? (
          /* DYNAMIC SPLIT-SCREEN CONVERSATIONAL WORKSPACE */
          <div className="flex-1 flex overflow-hidden relative">
            
            {/* Left Pane: Conversation Engine (Hidden when Canvas is Fullscreen) */}
            <div
              className={`transition-all duration-200 h-full flex flex-col ${
                isCanvasFullscreen
                  ? 'hidden'
                  : 'w-full md:w-[48%] lg:w-[46%] xl:w-[42%] shrink-0'
              }`}
            >
              <ConversationPane
                conversationId={conversationId}
                projectId={selectedProjectId}
                onConversationCreated={(id) => setConversationId(id)}
                onArtifactCreated={(art) => {
                  setActiveArtifact(art);
                  setIsCanvasVisible(true);
                }}
                onSelectArtifact={handleSelectArtifact}
                activeArtifactId={activeArtifact?.id}
              />
            </div>

            {/* Right Pane: Interactive Artifact Canvas */}
            {(isCanvasVisible || isCanvasFullscreen) && (
              <div
                className={`transition-all duration-200 h-full flex flex-col ${
                  isCanvasFullscreen
                    ? 'w-full'
                    : 'hidden md:flex flex-1 min-w-0'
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
