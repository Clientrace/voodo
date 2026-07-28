"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Task, Project, Priority, Subtask } from '@/types';
import { calculateNextDueDate } from '@/utils/recurrence';

interface TaskContextType {
  tasks: Task[];
  projects: Project[];
  activeProjectId: string | undefined;
  activeTag: string | undefined;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setActiveProjectId: (id: string | undefined) => void;
  setActiveTag: (tag: string | undefined) => void;
  addTask: (task: Partial<Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addProject: (name: string, color: string) => void;
  deleteProject: (id: string) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(undefined);
  const [activeTag, setActiveTag] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('voodo_tasks');
    const savedProjects = localStorage.getItem('voodo_projects');
    
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    } else {
      // Default projects
      const defaultProjects: Project[] = [
        { id: 'inbox', name: 'Inbox', color: '#71717a' },
        { id: 'work', name: 'Work', color: '#3b82f6' },
        { id: 'personal', name: 'Personal', color: '#10b981' },
      ];
      setProjects(defaultProjects);
    }
    setIsInitialized(true);
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('voodo_tasks', JSON.stringify(tasks));
      localStorage.setItem('voodo_projects', JSON.stringify(projects));
    }
  }, [tasks, projects, isInitialized]);

  const addTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: '',
      completed: false,
      subtasks: [],
      priority: 'None',
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      projectId: activeProjectId || 'inbox',
      ...taskData,
    } as Task;
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => {
      const currentTask = prev.find(t => t.id === id);
      if (!currentTask) return prev;

      const isMarkingCompleted = updates.completed === true && !currentTask.completed;
      let nextTasks = [...prev];

      if (isMarkingCompleted && currentTask.recurrence) {
        const nextDueDate = calculateNextDueDate(currentTask.dueDate, currentTask.recurrence);
        if (nextDueDate) {
          const nextTaskInstance: Task = {
            ...currentTask,
            id: crypto.randomUUID(),
            completed: false,
            dueDate: nextDueDate.toISOString(),
            subtasks: currentTask.subtasks ? currentTask.subtasks.map(s => ({ ...s, completed: false })) : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          nextTasks.unshift(nextTaskInstance);
        }
      }

      // Apply updates and update updatedAt
      const updatedTasks = nextTasks.map(t => 
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      );

      // If task was just marked completed, move it to the end
      if (isMarkingCompleted) {
        const completedTask = updatedTasks.find(t => t.id === id);
        if (completedTask) {
          return [...updatedTasks.filter(t => t.id !== id), completedTask];
        }
      }

      return updatedTasks;
    });
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addProject = (name: string, color: string) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name,
      color,
    };
    setProjects(prev => [...prev, newProject]);
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    // Reassign tasks to inbox? Or delete them? Let's reassign to inbox.
    setTasks(prev => prev.map(t => t.projectId === id ? { ...t, projectId: 'inbox' } : t));
  };

  return (
    <TaskContext.Provider value={{
      tasks,
      projects,
      activeProjectId,
      activeTag,
      searchQuery,
      setSearchQuery,
      setActiveProjectId,
      setActiveTag,
      addTask,
      updateTask,
      deleteTask,
      addProject,
      deleteProject,
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
