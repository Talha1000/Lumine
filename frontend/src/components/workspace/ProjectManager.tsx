'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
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
    fetch('/api/v1/workspaces', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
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
    fetch(`/api/v1/projects?workspace_id=${activeWorkspaceId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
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
    if (!token || !activeWorkspaceId || !newProjectName.trim()) return;
    setIsCreating(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          workspace_id: activeWorkspaceId,
          name: newProjectName,
          description: newProjectDesc,
          category: newProjectCat
        })
      });
      if (res.ok) {
        setNewProjectName('');
        setNewProjectDesc('');
        loadProjects();
      } else {
        const err = await res.json();
        setErrorMsg(err.detail || 'Failed to create project.');
      }
    } catch {
      setErrorMsg('Network error.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProject = async (projId: string) => {
    if (!token || !confirm("Are you sure you want to delete this project and all its generated documents?")) return;
    try {
      await fetch(`/api/v1/projects/${projId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      loadProjects();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Selector */}
      {workspaces.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
            Active Workspace:
          </span>
          <select
            value={activeWorkspaceId}
            onChange={(e) => setActiveWorkspaceId(e.target.value)}
            className="text-xs px-2.5 py-1.5 font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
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
      <Card className="p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <FolderPlus className="w-4 h-4 text-blue-500" />
          Initialize New Business Project
        </h3>
        <form onSubmit={handleCreateProject} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <Input
              placeholder="Project Name (e.g. Q3 EMEA Expansion)"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              required
            />
          </div>
          <div>
            <select
              value={newProjectCat}
              onChange={(e) => setNewProjectCat(e.target.value)}
              className="w-full text-sm px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="strategy">Corporate Strategy</option>
              <option value="fundraising">Fundraising & Investor</option>
              <option value="finance">Financial Planning</option>
              <option value="marketing">Marketing & Launch</option>
              <option value="operations">Operations & SOPs</option>
            </select>
          </div>
          <div>
            <Button type="submit" isLoading={isCreating} className="w-full">
              Create Project
            </Button>
          </div>
        </form>
        {errorMsg && (
          <p className="text-xs text-red-500 mt-2">{errorMsg}</p>
        )}
      </Card>

      {/* Projects Listing */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Projects in this Workspace ({projects.length})
        </h3>

        {projects.length === 0 ? (
          <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
            <Folder className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No projects created yet. Initialize your first project above to bind generated deliverables and context.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((proj) => {
              const isSelected = selectedProjectId === proj.id;
              return (
                <Card
                  key={proj.id}
                  className={`p-4 transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20'
                      : 'hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="purple">{proj.category.toUpperCase()}</Badge>
                      <button
                        onClick={() => handleDeleteProject(proj.id)}
                        className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="font-bold text-base text-slate-900 dark:text-white">
                      {proj.name}
                    </h4>
                    {proj.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                        {proj.description}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500">
                      <span>{proj.documents?.length || 0} Documents</span>
                      <span>{proj.files?.length || 0} Assets</span>
                    </div>
                  </div>

                  {onSelectProject && (
                    <Button
                      variant={isSelected ? "outline" : "secondary"}
                      size="sm"
                      onClick={() => onSelectProject(proj.id, proj.name)}
                      className="mt-4 w-full"
                    >
                      {isSelected ? "Active Project" : "Select Project"}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
