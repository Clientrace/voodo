"use client";

import React, { useEffect, useRef } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { isPast, parseISO, differenceInSeconds } from 'date-fns';

export function NotificationManager() {
  const { tasks, updateTask } = useTasks();
  const notifiedTasksRef = useRef<Set<string>>(new Set());

  // Request permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, []);

  // Poll for due tasks
  useEffect(() => {
    const checkReminders = () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      const now = new Date();

      tasks.forEach(task => {
        if (task.completed || !task.dueDate) return;

        const dueDate = parseISO(task.dueDate);
        const secDiff = differenceInSeconds(now, dueDate);

        // If the task is due right now (or up to 1 minute overdue) and hasn't been notified yet
        if (secDiff >= 0 && secDiff < 60 && !notifiedTasksRef.current.has(task.id)) {
          notifiedTasksRef.current.add(task.id);
          
          // Trigger browser notification
          new Notification("Task Due! - VOODO", {
            body: task.text,
            icon: "/favicon.ico", // Standard Next.js favicon
            requireInteraction: true
          });
        }
      });
    };

    // Check every 10 seconds
    const interval = setInterval(checkReminders, 10000);

    // Run immediately on tasks change
    checkReminders();

    return () => clearInterval(interval);
  }, [tasks]);

  return null; // Silent background component
}
