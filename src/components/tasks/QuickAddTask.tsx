import React, { useState } from 'react';
import { addDays, format, startOfDay } from 'date-fns';
import { Calendar, Flag, Folder, Plus } from 'lucide-react';
import { Project } from '../../types/project';
import { TaskInput, TaskPriority } from '../../types/task';

interface QuickAddTaskProps {
  projects: Project[];
  defaultProjectId?: string | null;
  defaultDueToday?: boolean;
  onAddTask: (input: TaskInput) => Promise<void>;
  placeholder?: string;
}

export function QuickAddTask({
  projects,
  defaultProjectId = null,
  defaultDueToday = false,
  onAddTask,
  placeholder = 'Quick add a task and press Enter...',
}: QuickAddTaskProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [projectId, setProjectId] = useState<string>(defaultProjectId ?? '');
  const [dueDateStr, setDueDateStr] = useState<string>(
    defaultDueToday ? format(new Date(), 'yyyy-MM-dd') : ''
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      let parsedDate: Date | null = null;
      if (dueDateStr) {
        const [y, m, d] = dueDateStr.split('-').map(Number);
        if (y && m && d) {
          parsedDate = startOfDay(new Date(y, m - 1, d));
        }
      }

      await onAddTask({
        title: trimmed,
        priority,
        projectId: projectId || null,
        dueDate: parsedDate,
      });

      setTitle('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent-primary)]"
    >
      <div className="flex items-center gap-2.5">
        <Plus className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder={placeholder}
          aria-label="Quick add task title"
          className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none min-w-0"
        />
        <button
          type="submit"
          disabled={!title.trim() || submitting}
          className="px-3 py-1.5 text-xs font-medium rounded-md bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
        >
          {submitting ? 'Adding...' : 'Add'}
        </button>
      </div>

      <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <button
            type="button"
            onClick={() => setDueDateStr(format(new Date(), 'yyyy-MM-dd'))}
            className={`px-2 py-0.5 rounded transition-colors ${
              dueDateStr === format(new Date(), 'yyyy-MM-dd')
                ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)] font-medium'
                : 'hover:bg-[var(--bg-main)]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDueDateStr(format(addDays(new Date(), 1), 'yyyy-MM-dd'))}
            className={`px-2 py-0.5 rounded transition-colors ${
              dueDateStr === format(addDays(new Date(), 1), 'yyyy-MM-dd')
                ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)] font-medium'
                : 'hover:bg-[var(--bg-main)]'
            }`}
          >
            Tomorrow
          </button>
          <input
            type="date"
            value={dueDateStr}
            onChange={(e) => setDueDateStr(e.target.value)}
            aria-label="Quick add due date"
            className="bg-transparent text-xs text-[var(--text-secondary)] font-mono-tabular focus:outline-none cursor-pointer"
          />
          {dueDateStr && (
            <button
              type="button"
              onClick={() => setDueDateStr('')}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] px-1"
            >
              Clear
            </button>
          )}
        </div>

        <span aria-hidden="true" className="text-[var(--border-subtle)] hidden sm:inline">
          |
        </span>

        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <Flag className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            aria-label="Quick add priority"
            className="bg-transparent text-xs text-[var(--text-secondary)] focus:outline-none cursor-pointer"
          >
            <option value="low" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
              Low priority
            </option>
            <option value="medium" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
              Medium priority
            </option>
            <option value="high" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
              High priority
            </option>
          </select>
        </label>

        <span aria-hidden="true" className="text-[var(--border-subtle)] hidden sm:inline">
          |
        </span>

        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <Folder className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            aria-label="Quick add project"
            className="bg-transparent text-xs text-[var(--text-secondary)] focus:outline-none cursor-pointer max-w-[140px]"
          >
            <option value="" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
              No project
            </option>
            {projects.map((p) => (
              <option
                key={p.id}
                value={p.id}
                className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </form>
  );
}
