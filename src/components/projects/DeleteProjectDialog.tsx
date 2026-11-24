import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Project } from '../../types/project';

interface DeleteProjectDialogProps {
  open: boolean;
  project: Project | null;
  taskCount: number;
  loading?: boolean;
  onConfirm: (action: 'unassign' | 'delete') => void;
  onCancel: () => void;
}

export function DeleteProjectDialog({
  open,
  project,
  taskCount,
  loading = false,
  onConfirm,
  onCancel,
}: DeleteProjectDialogProps) {
  const [action, setAction] = useState<'unassign' | 'delete'>('unassign');

  useEffect(() => {
    if (open) setAction('unassign');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open || !project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-project-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--danger-soft)] text-[var(--danger)]">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="delete-project-title"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Delete &ldquo;{project.name}&rdquo;?
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {taskCount === 0
                  ? 'This project has no associated tasks and will be permanently removed.'
                  : `This project currently contains ${taskCount} ${
                      taskCount === 1 ? 'task' : 'tasks'
                    }. Choose what should happen to them:`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {taskCount > 0 && (
          <div className="mt-4 space-y-2">
            <label
              className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                action === 'unassign'
                  ? 'border-[var(--accent-primary)] bg-[var(--bg-soft-accent)]'
                  : 'border-[var(--border-subtle)] hover:bg-[var(--bg-main)]'
              }`}
            >
              <input
                type="radio"
                name="project-delete-action"
                checked={action === 'unassign'}
                onChange={() => setAction('unassign')}
                className="mt-0.5 accent-[var(--accent-primary)]"
              />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Keep tasks as unassigned
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tasks stay in your workspace without a project label.
                </p>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                action === 'delete'
                  ? 'border-[var(--danger)] bg-[var(--danger-soft)]'
                  : 'border-[var(--border-subtle)] hover:bg-[var(--bg-main)]'
              }`}
            >
              <input
                type="radio"
                name="project-delete-action"
                checked={action === 'delete'}
                onChange={() => setAction('delete')}
                className="mt-0.5 accent-[var(--danger)]"
              />
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Delete project and all {taskCount} tasks
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Associated tasks will be permanently deleted.
                </p>
              </div>
            </label>
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-3.5 py-2 text-sm font-medium rounded-md border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(action)}
            disabled={loading}
            className="px-3.5 py-2 text-sm font-medium rounded-md bg-[var(--danger)] text-white hover:opacity-90 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Deleting...' : 'Delete project'}
          </button>
        </div>
      </div>
    </div>
  );
}
