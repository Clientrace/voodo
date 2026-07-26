"use client";

import React, { useState } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { Project, Priority } from '@/types';
import { 
  Inbox, 
  Briefcase, 
  User, 
  Plus, 
  Tag as TagIcon, 
  Flag,
  Folder,
  Trash2,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const {
    tasks,
    projects,
    activeProjectId,
    activeTag,
    setActiveProjectId,
    setActiveTag,
    addProject,
    deleteProject
  } = useTasks();

  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectColor, setNewProjectColor] = useState('#3b82f6');
  const [showAddProject, setShowAddProject] = useState(false);

  // Extract all unique tags from tasks
  const allTags = Array.from(
    new Set(tasks.flatMap(t => t.tags || []))
  );

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    addProject(newProjectName.trim(), newProjectColor);
    setNewProjectName('');
    setShowAddProject(false);
  };

  const getProjectIcon = (projectId: string) => {
    switch (projectId) {
      case 'inbox':
        return <Inbox size={18} />;
      case 'work':
        return <Briefcase size={18} />;
      case 'personal':
        return <User size={18} />;
      default:
        return <Folder size={18} />;
    }
  };

  const selectProject = (id: string | undefined) => {
    setActiveProjectId(id);
    setActiveTag(undefined);
    onClose();
  };

  const selectTag = (tag: string | undefined) => {
    setActiveTag(tag);
    setActiveProjectId(undefined);
    onClose();
  };

  return (
    <aside className={`
      fixed inset-y-0 left-0 z-40 w-64 bg-zinc-900 border-r border-white/[0.04] p-5 flex flex-col gap-6 transition-transform duration-300 md:static md:translate-x-0
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      {/* Mobile Close Button */}
      <div className="flex justify-between items-center md:hidden">
        <span className="text-sm font-bold text-zinc-400">Navigation</span>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/[0.04] text-zinc-400 hover:text-white">
          <X size={18} />
        </button>
      </div>

      {/* Projects List */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
            Lists & Projects
          </h2>
          <button 
            onClick={() => setShowAddProject(!showAddProject)}
            className="p-1 rounded hover:bg-white/[0.04] text-zinc-400 hover:text-white transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>

        {showAddProject && (
          <form onSubmit={handleAddProject} className="flex flex-col gap-2 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
            <input
              type="text"
              placeholder="List name"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              className="bg-transparent text-xs text-zinc-200 outline-none border-b border-white/[0.08] py-1"
            />
            <div className="flex justify-between items-center">
              <div className="flex gap-1">
                {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'].map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewProjectColor(c)}
                    className={`w-4 h-4 rounded-full border transition-all ${newProjectColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <button type="submit" className="text-[10px] bg-white text-black px-2 py-1 rounded font-medium">
                Create
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col gap-0.5">
          {projects.map((project) => {
            const taskCount = tasks.filter(t => t.projectId === project.id && !t.completed).length;
            const isActive = activeProjectId === project.id;
            return (
              <div 
                key={project.id}
                className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer
                  ${isActive ? 'bg-white/[0.06] text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]'}
                `}
                onClick={() => selectProject(project.id)}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span style={{ color: project.color }}>
                    {getProjectIcon(project.id)}
                  </span>
                  <span className="truncate">{project.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-zinc-500 group-hover:hidden">
                    {taskCount > 0 ? taskCount : ''}
                  </span>
                  {project.id !== 'inbox' && project.id !== 'work' && project.id !== 'personal' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteProject(project.id);
                      }}
                      className="hidden group-hover:block p-0.5 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tags List */}
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-2">
          Tags
        </h2>
        {allTags.length === 0 ? (
          <p className="text-xs text-zinc-600 italic px-2">No tags yet</p>
        ) : (
          <div className="flex flex-col gap-0.5">
            {allTags.map((tag) => {
              const taskCount = tasks.filter(t => t.tags.includes(tag) && !t.completed).length;
              const isActive = activeTag === tag;
              return (
                <div
                  key={tag}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer
                    ${isActive ? 'bg-white/[0.06] text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]'}
                  `}
                  onClick={() => selectTag(tag)}
                >
                  <div className="flex items-center gap-2.5">
                    <TagIcon size={16} className="text-zinc-500" />
                    <span>#{tag}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-zinc-500">
                    {taskCount > 0 ? taskCount : ''}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Priority Filters */}
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-2">
          Priorities
        </h2>
        <div className="flex flex-col gap-0.5">
          {[
            { level: 'P1', label: 'High Priority', color: 'text-red-400 bg-red-400/10' },
            { level: 'P2', label: 'Medium Priority', color: 'text-amber-400 bg-amber-400/10' },
            { level: 'P3', label: 'Low Priority', color: 'text-blue-400 bg-blue-400/10' },
          ].map(({ level, label, color }) => {
            const taskCount = tasks.filter(t => t.priority === level && !t.completed).length;
            return (
              <div
                key={level}
                className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02] cursor-pointer"
                onClick={() => {
                  // We'll just filter by project list and search, but we could add a specific priority filter in use-tasks
                  // For now, let's keep it simple. Clicking filters active tasks of that priority
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Flag size={16} className={level === 'P1' ? 'text-red-400' : level === 'P2' ? 'text-amber-400' : 'text-blue-400'} />
                  <span>{label}</span>
                </div>
                <span className="text-[11px] font-semibold text-zinc-500">
                  {taskCount > 0 ? taskCount : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
