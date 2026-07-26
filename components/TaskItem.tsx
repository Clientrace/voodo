"use client";

import React, { useState, useRef, useEffect } from 'react';
import { format, isPast, isToday, isTomorrow } from 'date-fns';
import { Trash2, Calendar, Check, Flag, Tag as TagIcon, X, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { Task, Priority, Subtask } from '@/types';
import { useTasks } from '@/hooks/use-tasks';

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  const { updateTask, deleteTask } = useTasks();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const handleToggle = () => {
    updateTask(task.id, { completed: !task.completed });
  };

  const handleUpdate = () => {
    if (editText.trim() && editText !== task.text) {
      updateTask(task.id, { text: editText.trim() });
    } else {
      setEditText(task.text);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleUpdate();
    if (e.key === 'Escape') {
      setEditText(task.text);
      setIsEditing(false);
    }
  };

  const cyclePriority = () => {
    const priorities: Priority[] = ['None', 'P3', 'P2', 'P1'];
    const nextIdx = (priorities.indexOf(task.priority) + 1) % priorities.length;
    updateTask(task.id, { priority: priorities[nextIdx] });
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateVal = e.target.value;
    updateTask(task.id, { dueDate: dateVal ? new Date(dateVal).toISOString() : undefined });
    setShowDatePicker(false);
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = newTag.trim().toLowerCase();
    if (tag && !task.tags.includes(tag)) {
      updateTask(task.id, { tags: [...task.tags, tag] });
    }
    setNewTag('');
    setShowTagInput(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    updateTask(task.id, { tags: task.tags.filter(t => t !== tagToRemove) });
  };

  // Subtask Actions
  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newSubtaskText.trim();
    if (!text) return;

    const newSub: Subtask = {
      id: crypto.randomUUID(),
      text,
      completed: false,
    };

    updateTask(task.id, { subtasks: [...(task.subtasks || []), newSub] });
    setNewSubtaskText('');
  };

  const handleToggleSubtask = (subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map(sub => 
      sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
    );
    updateTask(task.id, { subtasks: updatedSubtasks });
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const updatedSubtasks = task.subtasks.filter(sub => sub.id !== subtaskId);
    updateTask(task.id, { subtasks: updatedSubtasks });
  };

  const getDueDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return `Today at ${format(date, 'p')}`;
    if (isTomorrow(date)) return `Tomorrow at ${format(date, 'p')}`;
    return format(date, "MMM d 'at' p");
  };

  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !task.completed && !isToday(new Date(task.dueDate));

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'P1': return 'text-red-400 hover:text-red-300';
      case 'P2': return 'text-amber-400 hover:text-amber-300';
      case 'P3': return 'text-blue-400 hover:text-blue-300';
      default: return 'text-zinc-600 hover:text-zinc-400';
    }
  };

  const completedSubtasksCount = task.subtasks?.filter(s => s.completed).length || 0;
  const totalSubtasksCount = task.subtasks?.length || 0;

  return (
    <div className="group flex flex-col gap-2 rounded-xl border border-white/[.04] bg-white/[.02] p-4 transition-all hover:border-white/[.1] hover:bg-white/[.04]">
      <div className="flex items-start gap-4">
        {/* Toggle Expand Subtasks button */}
        {totalSubtasksCount > 0 && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-1 text-zinc-500 hover:text-zinc-300"
          >
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        )}

        <button
          onClick={handleToggle}
          className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border transition-all ${
            task.completed
              ? "border-green-500 bg-green-500 text-black"
              : "border-zinc-600 hover:border-zinc-400"
          }`}
        >
          {task.completed && <Check size={14} strokeWidth={3} />}
        </button>

        <div className="flex flex-1 flex-col gap-1 min-w-0">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleUpdate}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent text-sm font-medium outline-none text-zinc-100"
            />
          ) : (
            <span
              onClick={() => setIsEditing(true)}
              className={`cursor-text text-sm font-medium transition-all ${
                task.completed ? "text-zinc-500 line-through" : "text-zinc-200"
              }`}
            >
              {task.text}
            </span>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-1">
            {/* Due Date Display / Selector */}
            <div className="relative">
              {showDatePicker ? (
                <input
                  type="datetime-local"
                  onChange={handleDateChange}
                  onBlur={() => setShowDatePicker(false)}
                  className="bg-zinc-800 text-zinc-200 text-xs px-2 py-1 rounded outline-none border border-white/10"
                  autoFocus
                />
              ) : (
                <button
                  onClick={() => setShowDatePicker(true)}
                  className={`flex items-center gap-1.5 text-[11px] font-medium transition-colors ${
                    task.dueDate
                      ? isOverdue ? "text-red-400 hover:text-red-300" : "text-zinc-500 hover:text-zinc-400"
                      : "text-zinc-600 hover:text-zinc-400"
                  }`}
                >
                  <Calendar size={12} />
                  <span>{task.dueDate ? getDueDateLabel(task.dueDate) : 'Add date'}</span>
                </button>
              )}
            </div>

            {/* Subtasks Progress */}
            {totalSubtasksCount > 0 && (
              <span className="text-[10px] bg-white/[0.04] text-zinc-400 px-2 py-0.5 rounded-full font-semibold">
                {completedSubtasksCount}/{totalSubtasksCount} steps
              </span>
            )}

            {/* Tags Badges */}
            {task.tags.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] text-[10px] font-semibold text-zinc-400 px-2 py-0.5 rounded-full"
              >
                #{tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="text-zinc-500 hover:text-zinc-300"
                >
                  <X size={10} />
                </button>
              </span>
            ))}

            {/* Tag Adder */}
            {showTagInput ? (
              <form onSubmit={handleAddTag} className="inline-flex">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onBlur={() => setTimeout(() => setShowTagInput(false), 200)}
                  placeholder="tag"
                  className="bg-zinc-800 text-zinc-200 text-[10px] px-2 py-0.5 rounded-full outline-none border border-white/10 w-16"
                  autoFocus
                />
              </form>
            ) : (
              <button
                onClick={() => setShowTagInput(true)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-600 hover:text-zinc-400 px-2 py-0.5"
              >
                <TagIcon size={10} />
                <span>+ Tag</span>
              </button>
            )}

            {/* Quick Add Subtask Button */}
            {!isExpanded && (
              <button
                onClick={() => setIsExpanded(true)}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-600 hover:text-zinc-400 px-2 py-0.5"
              >
                <Plus size={10} />
                <span>+ Step</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={cyclePriority}
            className={`p-1.5 transition-colors ${getPriorityColor(task.priority)}`}
            title={`Priority: ${task.priority}`}
          >
            <Flag size={16} fill={task.priority !== 'None' ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => deleteTask(task.id)}
            className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
            title="Delete task"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Expanded Subtasks View */}
      {isExpanded && (
        <div className="mt-2 pl-9 pr-4 flex flex-col gap-2 border-t border-white/[0.03] pt-3">
          {task.subtasks?.map(sub => (
            <div key={sub.id} className="flex items-center gap-3 py-1 group/sub">
              <button
                onClick={() => handleToggleSubtask(sub.id)}
                className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-all ${
                  sub.completed
                    ? "border-green-500 bg-green-500 text-black"
                    : "border-zinc-700 hover:border-zinc-500"
                }`}
              >
                {sub.completed && <Check size={12} strokeWidth={3} />}
              </button>
              <span className={`text-xs flex-1 ${sub.completed ? 'text-zinc-500 line-through' : 'text-zinc-300'}`}>
                {sub.text}
              </span>
              <button
                onClick={() => handleDeleteSubtask(sub.id)}
                className="opacity-0 group-hover/sub:opacity-100 p-1 text-zinc-600 hover:text-red-400 transition-all"
              >
                <X size={12} />
              </button>
            </div>
          ))}

          {/* Subtask Input Form */}
          <form onSubmit={handleAddSubtask} className="flex items-center gap-2 mt-1">
            <input
              type="text"
              placeholder="Add step..."
              value={newSubtaskText}
              onChange={(e) => setNewSubtaskText(e.target.value)}
              className="bg-transparent text-xs text-zinc-300 placeholder:text-zinc-600 outline-none flex-1 border-b border-white/[0.04] focus:border-white/20 py-1"
            />
            <button
              type="submit"
              disabled={!newSubtaskText.trim()}
              className="text-[10px] text-zinc-400 hover:text-white disabled:opacity-50"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
