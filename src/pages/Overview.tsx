import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { format, isFuture } from 'date-fns';
import { ArrowRight, CalendarDays, Sun } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { TaskSkeleton } from '../components/common/TaskSkeleton';
import { WeeklyChart } from '../components/dashboard/WeeklyChart';
import { useWorkspace } from '../components/layout/AppLayout';
import { QuickAddTask } from '../components/tasks/QuickAddTask';
import { TaskRow } from '../components/tasks/TaskRow';
import { useAuth } from '../context/AuthContext';
import { getGreeting } from '../utils/dateUtils';

export function Overview() {
  const { profile, user } = useAuth();
  const {
    tasksLoading,
    projects,
    projectMap,
    activeTasks,
    completedTasks,
    overdueTasks,
    dueTodayTasks,
    todayTotal,
    todayDone,
    dailyProgressPercent,
    weeklyStats,
    weeklyTotalCompleted,
    searchQuery,
    openNewTaskModal,
    openEditTaskModal,
    handleAddTask,
    handleToggleTask,
    requestDeleteTask,
  } = useWorkspace();

  const firstName =
    (profile?.displayName || user?.displayName || 'there').split(' ')[0];
  const greeting = getGreeting();
  const todayLabel = format(new Date(), 'EEEE, MMMM d, yyyy');

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredToday = useMemo(() => {
    const activeToday = dueTodayTasks.filter((t) => !t.completed);
    if (!queryLower) return activeToday;
    return activeToday.filter(
      (t) =>
        t.title.toLowerCase().includes(queryLower) ||
        t.description.toLowerCase().includes(queryLower)
    );
  }, [dueTodayTasks, queryLower]);

  const upcomingPreview = useMemo(() => {
    const upcoming = activeTasks.filter(
      (t) => t.dueDate && isFuture(t.dueDate)
    );
    if (!queryLower) return upcoming.slice(0, 5);
    return upcoming
      .filter(
        (t) =>
          t.title.toLowerCase().includes(queryLower) ||
          t.description.toLowerCase().includes(queryLower)
      )
      .slice(0, 5);
  }, [activeTasks, queryLower]);

  return (
    <div className="space-y-7">
      {/* Greeting Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {greeting}, {firstName}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)] font-mono-tabular">
            {todayLabel}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
          <span>
            Today: <strong className="font-mono-tabular text-[var(--text-primary)]">{todayDone}/{todayTotal}</strong> completed
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular text-[var(--accent-primary)] font-medium">
            {dailyProgressPercent}%
          </span>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Active tasks</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono-tabular text-[var(--text-primary)]">
            {activeTasks.length}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Completed total</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono-tabular text-[var(--success)]">
            {completedTasks.length}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Overdue</p>
          <p
            className={`mt-1.5 text-2xl font-semibold font-mono-tabular ${
              overdueTasks.length > 0 ? 'text-[var(--danger)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {overdueTasks.length}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Completed (7 days)</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono-tabular text-[var(--accent-primary)]">
            {weeklyTotalCompleted}
          </p>
        </div>
      </section>

      {/* Quick Add */}
      <QuickAddTask
        projects={projects}
        defaultDueToday
        onAddTask={handleAddTask}
        placeholder="Add a task for today..."
      />

      {/* Weekly Completion + Daily Progress */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Weekly completion
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Tasks completed across the last 7 days
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-secondary)]">
              Daily progress:{' '}
              <strong className="font-mono-tabular text-[var(--text-primary)]">
                {dailyProgressPercent}%
              </strong>
            </span>
            <div className="w-24 h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                style={{ width: `${dailyProgressPercent}%` }}
              />
            </div>
          </div>
        </div>
        <WeeklyChart stats={weeklyStats} />
      </section>

      {/* Today's Tasks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Today&apos;s tasks
          </h3>
          <Link
            to="/my-day"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            <span>Open My Day</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {tasksLoading ? (
          <TaskSkeleton count={3} />
        ) : filteredToday.length === 0 ? (
          <EmptyState
            icon={Sun}
            title="Clear schedule for today"
            description="You have no pending tasks due today. Add one above or schedule from your backlog."
            actionLabel="Add task for today"
            onAction={() => openNewTaskModal({ dueDate: new Date() })}
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {filteredToday.map((task) => (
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

      {/* Upcoming Tasks Preview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Upcoming tasks
          </h3>
          <Link
            to="/upcoming"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            <span>View schedule</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {tasksLoading ? (
          <TaskSkeleton count={3} />
        ) : upcomingPreview.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Nothing scheduled ahead"
            description="Plan ahead by assigning due dates to upcoming tasks."
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {upcomingPreview.map((task) => (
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
    </div>
  );
}
