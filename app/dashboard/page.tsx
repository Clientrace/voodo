"use client";

import React, { useState } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { TaskInput } from "@/components/TaskInput";
import { TaskItem } from "@/components/TaskItem";
import { Sidebar } from "@/components/Sidebar";
import { ListTodo, Menu, Search } from "lucide-react";

export default function Home() {
  const { 
    tasks, 
    projects, 
    activeProjectId, 
    activeTag, 
    searchQuery, 
    setSearchQuery 
  } = useTasks();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Filter tasks based on active project, active tag, and search query
  const filteredTasks = tasks.filter(task => {
    // Search query filter
    if (searchQuery && !task.text.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Tag filter
    if (activeTag && !task.tags.includes(activeTag)) {
      return false;
    }

    // Project filter (only apply if tag is not active)
    if (!activeTag && activeProjectId && task.projectId !== activeProjectId) {
      return false;
    }

    return true;
  });

  const activeTasks = filteredTasks.filter(t => !t.completed);
  const completedTasks = filteredTasks.filter(t => t.completed);

  // Get current view title
  const getCurrentTitle = () => {
    if (activeTag) return `#${activeTag}`;
    if (activeProjectId) {
      const proj = projects.find(p => p.id === activeProjectId);
      return proj ? proj.name : "Tasks";
    }
    return "All Tasks";
  };

  return (
    <div className="flex flex-1 relative min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04] bg-zinc-900/50 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-lg hover:bg-white/[0.04] md:hidden text-zinc-400 hover:text-white"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white">
                <ListTodo size={18} />
              </div>
              <span className="font-bold text-sm tracking-tight">VOODO</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-xs w-full hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg py-1.5 pl-9 pr-4 text-xs outline-none focus:border-white/20 focus:bg-white/[0.06]"
            />
          </div>
        </header>

        <main className="flex-1 flex flex-col w-full max-w-3xl mx-auto py-10 px-6 gap-8">
          {/* Mobile Search Bar */}
          <div className="relative w-full sm:hidden">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg py-2 pl-9 pr-4 text-xs outline-none focus:border-white/20 focus:bg-white/[0.06]"
            />
          </div>

          {/* Title and stats */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{getCurrentTitle()}</h1>
            <p className="text-xs text-zinc-500 font-medium mt-1">
              {activeTasks.length} pending tasks
            </p>
          </div>

          {/* Input */}
          <TaskInput />

          {/* Tasks List */}
          <div className="flex flex-col gap-8">
            {/* Active Tasks */}
            <div className="flex flex-col gap-3">
              <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
                Active ({activeTasks.length})
              </h2>
              {activeTasks.length === 0 ? (
                <p className="text-zinc-500 text-sm italic px-1 py-2">
                  No active tasks here. Add one or clear filters!
                </p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {activeTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              )}
            </div>

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
                  Completed ({completedTasks.length})
                </h2>
                <div className="flex flex-col gap-2.5">
                  {completedTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
