import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Edit3,
  Flag,
  MoreHorizontal,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Project } from '../../types/project';
import { Task } from '../../types/task';
import { formatTaskDueDate, isTaskOverdue } from '../../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  project?: Project;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  showCompletedDate?: boolean;
}

const PRIORITY_META: Record<
  Task['priority'],
  { label: string; colorClass: string; borderClass: string }
> = {
  high: {
    label: 'High',
    colorClass: 'text-[var(--danger)]',
    borderClass: 'border-[var(--danger)]/70 hover:border-[var(--danger)]',
  },
  medium: {
    label: 'Medium',
    colorClass: 'text-[var(--warning)]',
    borderClass: 'border-[var(--warning)]/70 hover:border-[var(--warning)]',
  },
  low: {
    label: 'Low',
    colorClass: 'text-[var(--text-secondary)]',
    borderClass: 'border-[var(--text-muted)] hover:border-[var(--text-secondary)]',
  },
};

export function TaskRow({
  task,
  project,
  onToggleComplete,
  onEdit,
  onDelete,
  showCompletedDate = false,
}: TaskRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const overdue = isTaskOverdue(task);
  const dueLabel = formatTaskDueDate(task.dueDate, task.dueTime);
  const priorityInfo = PRIORITY_META[task.priority];

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleComplete(task);
  };

  return (
    <div
      onClick={() => onEdit(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(task);
        }
      }}
      className="group relative flex items-start gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-[var(--bg-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)] cursor-pointer"
    >
      <button
        type="button"
        onClick={handleCheckboxClick}
        aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
        className="relative -m-2 p-2.5 sm:-m-1 sm:p-1.5 flex items-center justify-center shrink-0 focus-visible:outline-none"
      >
        <span
          className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-all duration-150 ${
            task.completed
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-contrast)] scale-100'
              : `bg-transparent ${priorityInfo.borderClass}`
          }`}
        >
          <Check
            className={`h-3 w-3 stroke-[2.5] transition-all duration-150 ${
              task.completed ? 'opacity-100 scale-100' : 'opacity-0 scale-75 group-hover:opacity-35'
            }`}
          />
        </span>
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <p
            className={`text-[14px] font-medium leading-snug break-words transition-colors ${
              task.completed
                ? 'line-through text-[var(--text-muted)]'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {task.title}
          </p>
        </div>

        {task.description && (
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)] line-clamp-1">
            {task.description}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--text-secondary)]">
          {dueLabel && (
            <span
              className={`inline-flex items-center gap-1 font-mono-tabular ${
                overdue ? 'text-[var(--danger)] font-medium' : 'text-[var(--text-secondary)]'
              }`}
            >
              {overdue ? (
                <AlertCircle className="h-3 w-3 shrink-0" />
              ) : (
                <Calendar className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
              )}
              <span>{overdue ? `Overdue · ${dueLabel}` : dueLabel}</span>
            </span>
          )}

          {showCompletedDate && task.completedAt && (
            <span className="inline-flex items-center gap-1 font-mono-tabular text-[var(--success)]">
              <Check className="h-3 w-3 shrink-0" />
              <span>Completed {formatTaskDueDate(task.completedAt, null)}</span>
            </span>
          )}

          {(dueLabel || (showCompletedDate && task.completedAt)) && (
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              ·
            </span>
          )}

          <span className={`inline-flex items-center gap-1 ${priorityInfo.colorClass}`}>
            <Flag className="h-3 w-3 shrink-0" />
            <span>{priorityInfo.label}</span>
          </span>

          {project && (
            <>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span
                  className="h-2 w-2 rounded-[2px] shrink-0"
                  style={{ backgroundColor: project.color }}
                />
                <span className="truncate max-w-[140px]">{project.name}</span>
              </span>
            </>
          )}

          {task.tags.length > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="inline-flex flex-wrap items-center gap-1.5 text-[var(--text-muted)]">
                {task.tags.slice(0, 3).map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
                {task.tags.length > 3 && <span>+{task.tags.length - 3}</span>}
              </span>
            </>
          )}
        </div>
      </div>

      <div
        ref={menuRef}
        className="relative shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={`More actions for "${task.title}"`}
          aria-expanded={menuOpen}
          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)] transition-all"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-9 z-30 w-44 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 shadow-md">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit(task);
              }}
              className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              Edit task
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onToggleComplete(task);
              }}
              className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors"
            >
              {task.completed ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                  Restore task
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                  Mark complete
                </>
              )}
            </button>
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete(task);
              }}
              className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete task
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
