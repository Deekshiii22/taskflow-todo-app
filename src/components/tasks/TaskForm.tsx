import React, { useEffect, useState } from 'react';
import { addDays, format, startOfDay } from 'date-fns';
import { useForm } from 'react-hook-form';
import { Calendar, Clock, Flag, Folder, Tag, X } from 'lucide-react';
import { Project } from '../../types/project';
import { Task, TaskInput, TaskPriority } from '../../types/task';
import { VALIDATION_LIMITS } from '../../utils/validation';

export interface TaskFormProps {
  task?: Task | null;
  projects: Project[];
  defaultProjectId?: string | null;
  defaultDueDate?: Date | null;
  onSubmit: (data: TaskInput) => Promise<void> | void;
  onCancel?: () => void;
  submitLabel?: string;
  submitting?: boolean;
  externalError?: string | null;
}

interface TaskFormValues {
  title: string;
  description: string;
  dueDateStr: string;
  dueTime: string;
  priority: TaskPriority;
  projectId: string;
  completed: boolean;
}

export function TaskForm({
  task = null,
  projects,
  defaultProjectId = null,
  defaultDueDate = null,
  onSubmit,
  onCancel,
  submitLabel,
  submitting = false,
  externalError = null,
}: TaskFormProps) {
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tagError, setTagError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    defaultValues: {
      title: '',
      description: '',
      dueDateStr: '',
      dueTime: '',
      priority: 'medium',
      projectId: '',
      completed: false,
    },
  });

  const dueDateStr = watch('dueDateStr');
  const priority = watch('priority');

  useEffect(() => {
    if (!dueDateStr) {
      setValue('dueTime', '');
    }
  }, [dueDateStr, setValue]);

  useEffect(() => {
    setTagError(null);
    setTagInput('');
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        dueDateStr: task.dueDate ? format(task.dueDate, 'yyyy-MM-dd') : '',
        dueTime: task.dueTime ?? '',
        priority: task.priority,
        projectId: task.projectId ?? '',
        completed: task.completed,
      });
      setTags(task.tags);
    } else {
      reset({
        title: '',
        description: '',
        dueDateStr: defaultDueDate ? format(defaultDueDate, 'yyyy-MM-dd') : '',
        dueTime: '',
        priority: 'medium',
        projectId: defaultProjectId ?? '',
        completed: false,
      });
      setTags([]);
    }
  }, [task, defaultProjectId, defaultDueDate, reset]);

  const addTag = () => {
    setTagError(null);
    const cleaned = tagInput.trim().replace(/^#/, '').slice(0, VALIDATION_LIMITS.TAG_MAX);
    if (!cleaned) return;
    if (tags.length >= VALIDATION_LIMITS.TAGS_COUNT_MAX) {
      setTagError(`Maximum ${VALIDATION_LIMITS.TAGS_COUNT_MAX} tags per task.`);
      return;
    }
    if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTags([...tags, cleaned]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTagError(null);
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleFormSubmit = async (values: TaskFormValues) => {
    let parsedDate: Date | null = null;
    if (values.dueDateStr) {
      const [y, m, d] = values.dueDateStr.split('-').map(Number);
      if (y && m && d) {
        parsedDate = startOfDay(new Date(y, m - 1, d));
      }
    }

    const pendingTag = tagInput.trim().replace(/^#/, '').slice(0, VALIDATION_LIMITS.TAG_MAX);
    const finalTags =
      pendingTag &&
      tags.length < VALIDATION_LIMITS.TAGS_COUNT_MAX &&
      !tags.some((t) => t.toLowerCase() === pendingTag.toLowerCase())
        ? [...tags, pendingTag]
        : tags;

    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: parsedDate,
      dueTime: parsedDate && values.dueTime ? values.dueTime : null,
      priority: values.priority,
      projectId: values.projectId || null,
      tags: finalTags,
      completed: values.completed,
    });
  };

  const busy = submitting || isSubmitting;
  const displayedError = externalError || tagError;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="p-5 space-y-4 max-h-[82vh] overflow-y-auto"
    >
      {displayedError && (
        <div className="rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">
          {displayedError}
        </div>
      )}

      <div>
        <label
          htmlFor="task-title"
          className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
        >
          Task title <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          autoFocus
          maxLength={VALIDATION_LIMITS.TASK_TITLE_MAX}
          placeholder="What needs to get done?"
          {...register('title', {
            required: 'Task title is required.',
            maxLength: {
              value: VALIDATION_LIMITS.TASK_TITLE_MAX,
              message: `Maximum ${VALIDATION_LIMITS.TASK_TITLE_MAX} characters.`,
            },
            validate: (v) => v.trim().length > 0 || 'Task title cannot be blank.',
          })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
        />
        {errors.title && (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="task-desc"
          className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
        >
          Description
        </label>
        <textarea
          id="task-desc"
          rows={3}
          maxLength={VALIDATION_LIMITS.TASK_DESCRIPTION_MAX}
          placeholder="Add notes, links, or context..."
          {...register('description', {
            maxLength: {
              value: VALIDATION_LIMITS.TASK_DESCRIPTION_MAX,
              message: `Maximum ${VALIDATION_LIMITS.TASK_DESCRIPTION_MAX} characters.`,
            },
          })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none resize-y"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            Due date
          </span>
          <div className="flex items-center gap-1.5 mb-1.5">
            <button
              type="button"
              onClick={() =>
                setValue('dueDateStr', format(new Date(), 'yyyy-MM-dd'), {
                  shouldDirty: true,
                })
              }
              className={`px-2 py-1 text-xs rounded border border-[var(--border-subtle)] transition-colors ${
                dueDateStr === format(new Date(), 'yyyy-MM-dd')
                  ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)] border-[var(--accent-primary)]/40 font-medium'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-main)]'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() =>
                setValue('dueDateStr', format(addDays(new Date(), 1), 'yyyy-MM-dd'), {
                  shouldDirty: true,
                })
              }
              className={`px-2 py-1 text-xs rounded border border-[var(--border-subtle)] transition-colors ${
                dueDateStr === format(addDays(new Date(), 1), 'yyyy-MM-dd')
                  ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)] border-[var(--accent-primary)]/40 font-medium'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-main)]'
              }`}
            >
              Tomorrow
            </button>
            {dueDateStr && (
              <button
                type="button"
                onClick={() => {
                  setValue('dueDateStr', '', { shouldDirty: true });
                  setValue('dueTime', '', { shouldDirty: true });
                }}
                className="px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Clear
              </button>
            )}
          </div>
          <input
            type="date"
            aria-label="Due date"
            {...register('dueDateStr')}
            className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 text-sm font-mono-tabular text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="task-due-time"
            className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            Due time (optional)
          </label>
          <input
            id="task-due-time"
            type="time"
            disabled={!dueDateStr}
            {...register('dueTime')}
            className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 text-sm font-mono-tabular text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-45"
          />
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {dueDateStr ? '24-hour reminder time' : 'Select a due date first'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            <Flag className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            Priority
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)]">
            {(['low', 'medium', 'high'] as TaskPriority[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setValue('priority', level, { shouldDirty: true })}
                className={`py-1.5 text-xs font-medium rounded capitalize transition-colors ${
                  priority === level
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="task-project"
            className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            <Folder className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            Project
          </label>
          <select
            id="task-project"
            {...register('projectId')}
            className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="">Unassigned</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="task-tags"
          className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-1.5"
        >
          <Tag className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          Tags (up to 10)
        </label>
        <div className="flex items-center gap-2">
          <input
            id="task-tags"
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            maxLength={VALIDATION_LIMITS.TAG_MAX}
            placeholder="Type a tag and press Enter"
            className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={addTag}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors whitespace-nowrap"
          >
            Add tag
          </button>
        </div>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            {tags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1">
                <span>#{t}</span>
                <button
                  type="button"
                  onClick={() => removeTag(t)}
                  aria-label={`Remove tag ${t}`}
                  className="text-[var(--text-muted)] hover:text-[var(--danger)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {task && (
        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            {...register('completed')}
            className="h-4 w-4 rounded border-[var(--border-subtle)] accent-[var(--accent-primary)]"
          />
          <span className="text-sm text-[var(--text-primary)]">Mark task as completed</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-sm font-medium rounded-md border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2 text-sm font-medium rounded-md bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {busy ? 'Saving...' : submitLabel || (task ? 'Save changes' : 'Create task')}
        </button>
      </div>
    </form>
  );
}
