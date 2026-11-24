import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { createTask, updateTask } from '../../services/taskService';
import { Project } from '../../types/project';
import { Task, TaskInput } from '../../types/task';
import { TaskForm } from './TaskForm';

export interface TaskModalProps {
  open: boolean;
  task: Task | null;
  projects: Project[];
  defaultProjectId?: string | null;
  defaultDueDate?: Date | null;
  onClose: () => void;
  onSave?: (data: TaskInput, existingTask?: Task) => Promise<void>;
  onSuccess?: (mode: 'create' | 'update') => void;
  onRequestDelete?: (task: Task) => void;
}

function extractReadableError(err: unknown): string {
  if (!(err instanceof Error)) return 'Unable to save task. Please try again.';
  try {
    const parsed = JSON.parse(err.message);
    if (parsed && typeof parsed.error === 'string') {
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return err.message || 'Unable to save task. Please try again.';
}

export function TaskModal({
  open,
  task,
  projects,
  defaultProjectId = null,
  defaultDueDate = null,
  onClose,
  onSave,
  onSuccess,
  onRequestDelete,
}: TaskModalProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFormError(null);
      setSaving(false);
    }
  }, [open, task]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmitTask = async (payload: TaskInput) => {
    setFormError(null);
    setSaving(true);
    try {
      if (onSave) {
        await onSave(payload, task ?? undefined);
      } else {
        if (!user) {
          throw new Error('You must be signed in to save tasks.');
        }
        if (task) {
          await updateTask(user.uid, task.id, payload, task.completed);
          showToast('Task updated', 'success');
          onSuccess?.('update');
        } else {
          await createTask(user.uid, payload);
          showToast('Task created', 'success');
          onSuccess?.('create');
        }
      }
      onClose();
    } catch (err) {
      const readable = extractReadableError(err);
      setFormError(readable);
      showToast(readable, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden transition-all duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <h2 id="task-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <div className="flex items-center gap-1.5">
            {task && onRequestDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestDelete(task);
                }}
                aria-label="Delete task"
                className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <TaskForm
          task={task}
          projects={projects}
          defaultProjectId={defaultProjectId}
          defaultDueDate={defaultDueDate}
          onSubmit={handleSubmitTask}
          onCancel={onClose}
          submitting={saving}
          externalError={formError}
        />
      </div>
    </div>
  );
}
