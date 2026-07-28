export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export type Priority = 'P1' | 'P2' | 'P3' | 'None';

export interface Recurrence {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string; // ISO string
  reminderTime?: string; // ISO string
  recurrence?: Recurrence;
  projectId?: string;
  subtasks: Subtask[];
  priority: Priority;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface TaskStore {
  tasks: Task[];
  projects: Project[];
  activeProjectId?: string;
  activeTag?: string;
  searchQuery: string;
}
