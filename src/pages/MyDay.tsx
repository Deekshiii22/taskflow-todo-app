import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { AlertCircle, ChevronDown, ChevronRight, Sun } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { TaskSkeleton } from '../components/common/TaskSkeleton';
import { useWorkspace } from '../components/layout/AppLayout';
import { QuickAddTask } from '../components/tasks/QuickAddTask';
import { TaskRow } from '../components/tasks/TaskRow';

export function MyDay() {
  const {
    tasksLoading,
    projects,
    projectMap,
    overdueTasks,
    dueTodayTasks,
    todayTotal,
    todayDone,
    dailyProgressPercent,
    searchQuery,
    openNewTaskModal,
    openEditTaskModal,
    handleAddTask,
    handleToggleTask,
    requestDeleteTask,
  } = useWorkspace();

  const [completedOpen, setCompletedOpen] = useState(false);
  const queryLower = searchQuery.trim().toLowerCase();

  const matchesSearch = (title: string, desc: string) =>
    !queryLower ||
    title.toLowerCase().includes(queryLower) ||
    desc.toLowerCase().includes(queryLower);

  const filteredOverdue = useMemo(
    () => overdueTasks.filter((t) => matchesSearch(t.title, t.description)),
    [overdueTasks, queryLower]
  );

  const todayActive = useMemo(
    () => dueTodayTasks.filter((t) => !t.completed && matchesSearch(t.title, t.description)),
    [dueTodayTasks, queryLower]
  );

  const todayCompleted = useMemo(
    () => dueTodayTasks.filter((t) => t.completed && matchesSearch(t.title, t.description)),
    [dueTodayTasks, queryLower]
  );

  return (
    <div className="space-y-6">
      {/* Daily Progress Header */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {format(new Date(), 'EEEE, MMMM d')}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 tabular-nums">
              {todayTotal === 0
                ? 'Add tasks due today to track your daily progress.'
                : `${todayDone} of ${todayTotal} today's tasks completed`}
            </p>
          </div>
          <span className="font-mono-tabular text-sm font-semibold text-[var(--accent-primary)]">
            {dailyProgressPercent}%
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
            style={{ width: `${dailyProgressPercent}%` }}
          />
        </div>
      </section>

      {/* Quick Add */}
      <QuickAddTask
        projects={projects}
        defaultDueToday
        onAddTask={handleAddTask}
        placeholder="Add a task for today and press Enter..."
      />

      {tasksLoading ? (
        <TaskSkeleton count={5} />
      ) : (
        <div className="space-y-6">
          {/* Overdue Section */}
          {filteredOverdue.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--danger)]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>Needs attention · Overdue ({filteredOverdue.length})</span>
                </h3>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                {filteredOverdue.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    project={task.projectId ? projectMap.get(task.projectId) : undefined}
                    onToggleComplete={handleToggleTask}
                    onEdit={openEditTaskModal}
                    onDelete={requestDeleteTask}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Today's Active Tasks */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
              Today ({todayActive.length})
            </h3>
            {todayActive.length === 0 ? (
              <EmptyState
                icon={Sun}
                title="All caught up for today"
                description={
                  todayCompleted.length > 0
                    ? 'Every task due today has been completed.'
                    : 'No tasks are scheduled for today yet.'
                }
                actionLabel="Create today task"
                onAction={() => openNewTaskModal({ dueDate: new Date() })}
              />
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                {todayActive.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    project={task.projectId ? projectMap.get(task.projectId) : undefined}
                    onToggleComplete={handleToggleTask}
                    onEdit={openEditTaskModal}
                    onDelete={requestDeleteTask}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Completed Today (Collapsible) */}
          {todayCompleted.length > 0 && (
            <section className="space-y-2.5">
              <button
                type="button"
                onClick={() => setCompletedOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                {completedOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
                <span>Completed today ({todayCompleted.length})</span>
              </button>

              {completedOpen && (
                <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                  {todayCompleted.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      project={task.projectId ? projectMap.get(task.projectId) : undefined}
                      onToggleComplete={handleToggleTask}
                      onEdit={openEditTaskModal}
                      onDelete={requestDeleteTask}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
