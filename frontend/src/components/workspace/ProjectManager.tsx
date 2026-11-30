'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { FolderPlus, Folder, FileText, Trash2, ArrowRight } from 'lucide-react';

interface ProjectItem {
  id: string;
  name: string;
  description: string;
  category: string;
  created_at: string;
  documents: Array<{ id: string; title: string; doc_type: string }>;
  files: Array<{ id: string; file_name: string; file_type: string }>;
}

interface WorkspaceItem {
  id: string;
  name: string;
  slug: string;
}

export const ProjectManager: React.FC<{
  onSelectProject?: (projectId: string, projectName: string) => void;
  selectedProjectId?: string | null;
}> = ({ onSelectProject, selectedProjectId }) => {
  const { token } = useAuth();

  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectCat, setNewProjectCat] = useState('strategy');
  const [isCreating, setIsCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch workspaces
  useEffect(() => {
    if (!token) return;
    api.get<WorkspaceItem[]>('/api/v1/workspaces')
      .then((data) => {
        if (data && data.length > 0) {
          setWorkspaces(data);
          setActiveWorkspaceId(data[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, [token]);

  // Fetch projects for active workspace
  const loadProjects = () => {
    if (!token || !activeWorkspaceId) return;
    api.get<ProjectItem[]>(`/api/v1/projects?workspace_id=${activeWorkspaceId}`)
      .then((data) => {
        if (Array.isArray(data)) {
          setProjects(data);
        }
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    loadProjects();
  }, [token, activeWorkspaceId]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg("Please sign in or create an account to initialize and manage workspace projects.");
      return;
    }
    if (!newProjectName.trim()) {
      setErrorMsg("Please enter a valid project name.");
      return;
    }
    if (!activeWorkspaceId) {
      setErrorMsg("No active workspace found. Please select or initialize a workspace.");
      return;
    }
    setIsCreating(true);
    setErrorMsg(null);
    try {
      await api.post('/api/v1/projects', {
        workspace_id: activeWorkspaceId,
        name: newProjectName,
        description: newProjectDesc,
        category: newProjectCat
      });
      setNewProjectName('');
      setNewProjectDesc('');
      loadProjects();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create project.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProject = async (projId: string) => {
    if (!token || !confirm("Are you sure you want to delete this project and all its generated documents?")) return;
    try {
      await api.delete(`/api/v1/projects/${projId}`);
      loadProjects();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-2">
      {/* Workspace Selector */}
      {workspaces.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Active Workspace:
          </span>
          <select
            value={activeWorkspaceId}
            onChange={(e) => setActiveWorkspaceId(e.target.value)}
            className="text-xs px-3 py-1.5 font-medium bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Create Project Form */}
      <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3 flex items-center gap-2">
          <FolderPlus className="w-4 h-4 text-neutral-500" />
          Initialize New Business Project
        </h3>
        <form onSubmit={handleCreateProject} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <input
              type="text"
              placeholder="Project Name (e.g. Q3 EMEA Expansion)"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              required
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={newProjectCat}
              onChange={(e) => setNewProjectCat(e.target.value)}
              className="w-full text-xs sm:text-sm px-3 py-2.5 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
            >
              <option value="strategy">Corporate Strategy</option>
              <option value="fundraising">Fundraising & Investor</option>
              <option value="finance">Financial Planning</option>
              <option value="marketing">Marketing & Launch</option>
              <option value="operations">Operations & SOPs</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isCreating}
              className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center justify-center min-h-[42px]"
            >
              {isCreating ? "Initializing..." : "Create Project"}
            </button>
          </div>
        </form>
        {errorMsg && (
          <p className="text-xs text-red-500 dark:text-red-400 mt-2.5">{errorMsg}</p>
        )}
      </div>

      {/* Projects Listing */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Projects in this Workspace ({projects.length})
        </h3>

        {projects.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl bg-neutral-50/50 dark:bg-neutral-900/30">
            <Folder className="w-8 h-8 text-neutral-400 mx-auto mb-2 opacity-50" />
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              No projects created yet. Initialize your first project above to bind generated deliverables and context.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((proj) => {
              const isSelected = selectedProjectId === proj.id;
              return (
                <div
                  key={proj.id}
                  className={`p-4 rounded-2xl bg-white dark:bg-neutral-900 border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-neutral-900 dark:border-white ring-1 ring-neutral-900/10 dark:ring-white/10'
                      : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 capitalize">
                        {proj.category}
                      </span>
                      <button
                        onClick={() => handleDeleteProject(proj.id)}
                        className="p-1 text-neutral-400 hover:text-red-500 rounded transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="font-semibold text-sm text-neutral-900 dark:text-white">
                      {proj.name}
                    </h4>
                    {proj.description && (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-1">
                        {proj.description}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                      <span>{proj.documents?.length || 0} Documents</span>
                      <span>{proj.files?.length || 0} Assets</span>
                    </div>
                  </div>

                  {onSelectProject && (
                    <button
                      onClick={() => onSelectProject(proj.id, proj.name)}
                      className={`mt-4 w-full py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
                        isSelected
                          ? 'border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white'
                          : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {isSelected ? "Active Project" : "Select Project"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
