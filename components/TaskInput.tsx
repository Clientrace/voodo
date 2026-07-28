"use client";

import React, { useState, useEffect } from 'react';
import * as chrono from 'chrono-node';
import { format } from 'date-fns';
import { Calendar, Plus, Repeat } from 'lucide-react';
import { useTasks } from '@/hooks/use-tasks';
import { parseRecurrence, Recurrence } from '@/utils/recurrence';

export function TaskInput() {
  const [input, setInput] = useState('');
  const [parsedDate, setParsedDate] = useState<Date | null>(null);
  const [parsedRecur, setParsedRecur] = useState<any>(null);
  const { addTask } = useTasks();

  useEffect(() => {
    if (input.trim()) {
      // 1. Check for recurrence pattern first
      const { recurrence, calculatedDueDate } = parseRecurrence(input);
      setParsedRecur(recurrence || null);

      if (calculatedDueDate) {
        setParsedDate(calculatedDueDate);
      } else {
        // 2. Otherwise fall back to chrono-node for normal dates
        const results = chrono.parse(input);
        if (results.length > 0 && results[0].start) {
          setParsedDate(results[0].start.date());
        } else {
          setParsedDate(null);
        }
      }
    } else {
      setParsedDate(null);
      setParsedRecur(null);
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    let taskText = text;
    let dueDate = parsedDate?.toISOString();
    let priority: 'P1' | 'P2' | 'P3' | 'None' = 'None';
    const tags: string[] = [];
    let recurrence: any = undefined;

    // Extract tags (e.g. #work, #grocery)
    const tagMatches = taskText.match(/#(\w+)/g);
    if (tagMatches) {
      tagMatches.forEach(tag => {
        tags.push(tag.slice(1).toLowerCase());
        taskText = taskText.replace(tag, '');
      });
    }

    // Extract priorities (e.g. p1, p2, p3)
    const priorityMatch = taskText.match(/\b(p1|p2|p3)\b/i);
    if (priorityMatch) {
      const p = priorityMatch[1].toUpperCase() as 'P1' | 'P2' | 'P3';
      priority = p;
      taskText = taskText.replace(priorityMatch[0], '');
    }

    // Extract recurrence
    const recurResult = parseRecurrence(taskText);
    if (recurResult.recurrence) {
      recurrence = recurResult.recurrence;
      taskText = recurResult.cleanedText;
      if (recurResult.calculatedDueDate) {
        dueDate = recurResult.calculatedDueDate.toISOString();
      }
    }

    // Remove the date string from the text if it was parsed
    const results = chrono.parse(taskText);
    if (results.length > 0) {
      const dateText = results[0].text;
      taskText = taskText.replace(dateText, '');
      // If we don't have a due date yet, try to use parsed date
      if (!dueDate) {
        dueDate = results[0].start.date().toISOString();
      }
    }

    // Clean up whitespace
    taskText = taskText.trim().replace(/\s+/g, ' ');

    addTask({
      text: taskText || text,
      dueDate,
      priority,
      tags,
      recurrence,
    });

    setInput('');
    setParsedDate(null);
    setParsedRecur(null);
  };

  const getRecurrenceLabel = (r: any) => {
    if (!r) return '';
    if (r.dayOfWeek !== undefined) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return `Every ${days[r.dayOfWeek]}`;
    }
    const unit = r.type === 'daily' ? 'day' : r.type === 'weekly' ? 'week' : 'month';
    return r.interval === 1 ? `Every ${unit}` : `Every ${r.interval} ${unit}s`;
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center w-full group"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="What needs to be done? (e.g. Call Sarah tomorrow at 5pm #personal p1)"
          className="w-full rounded-xl border border-white/[.08] bg-white/[.03] px-5 py-4 pr-14 text-sm outline-none transition-all placeholder:text-zinc-500 focus:border-white/20 focus:bg-white/[.06] focus:ring-1 focus:ring-white/10 text-zinc-100"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="absolute right-2 p-2 rounded-lg bg-white text-black transition-all hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={20} />
        </button>
      </form>

      <div className="flex flex-wrap gap-3 px-3">
        {parsedDate && (
          <div className="flex items-center gap-2 text-xs text-blue-400 font-medium animate-in fade-in slide-in-from-top-1">
            <Calendar size={14} />
            <span>Due: {format(parsedDate, "PPP 'at' p")}</span>
          </div>
        )}
        {parsedRecur && (
          <div className="flex items-center gap-2 text-xs text-purple-400 font-medium animate-in fade-in slide-in-from-top-1">
            <Repeat size={14} />
            <span>Repeats: {getRecurrenceLabel(parsedRecur)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
