import { useMemo } from 'react';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { TaskSkeleton } from '../components/common/TaskSkeleton';
import { useWorkspace } from '../components/layout/AppLayout';
import { formatTaskDueDate } from '../utils/dateUtils';

export function Completed() {
  const {
    completedTasks,
    tasksLoading,
    projectMap,
    searchQuery,
    openEditTaskModal,
    handleToggleTask,
    requestDeleteTask,
  } = useWorkspace();

  const queryLower = searchQuery.trim().toLowerCase();

  const sortedCompleted = useMemo(() => {
    const filtered = !queryLower
      ? completedTasks
      : completedTasks.filter(
          (t) =>
            t.title.toLowerCase().includes(queryLower) ||
            t.description.toLowerCase().includes(queryLower)
        );
    return [...filtered].sort((a, b) => {
      const aTime = a.completedAt?.getTime() ?? a.updatedAt.getTime();
      const bTime = b.completedAt?.getTime() ?? b.updatedAt.getTime();
      return bTime - aTime;
    });
  }, [completedTasks, queryLower]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Review finished work, restore tasks back to active, or remove them permanently.
        </p>
        <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
          {sortedCompleted.length} completed
        </span>
      </div>

      {tasksLoading ? (
        <TaskSkeleton count={5} />
      ) : sortedCompleted.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed tasks"
          description="Tasks you mark as complete will appear here with their completion date."
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {sortedCompleted.map((task) => {
            const project = task.projectId ? projectMap.get(task.projectId) : undefined;
            return (
              <div
                key={task.id}
                className="flex items-start justify-between gap-4 px-4 py-3 hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => openEditTaskModal(task)}
                  className="flex-1 min-w-0 text-left focus-visible:outline-none"
                >
                  <p className="text-sm font-medium line-through text-[var(--text-secondary)] break-words">
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                      {task.description}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)]">
                    {task.completedAt && (
                      <span className="font-mono-tabular text-[var(--success)]">
                        Completed {formatTaskDueDate(task.completedAt, null)}
                      </span>
                    )}
                    {project && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                          <span
                            className="h-2 w-2 rounded-[2px]"
                            style={{ backgroundColor: project.color }}
                          />
                          <span>{project.name}</span>
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{task.priority}</span>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task)}
                    title="Restore task"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span className="hidden sm:inline">Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => requestDeleteTask(task)}
                    aria-label={`Delete "${task.title}" permanently`}
                    title="Delete permanently"
                    className="inline-flex items-center justify-center p-1.5 rounded-md border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--danger)]/40 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
