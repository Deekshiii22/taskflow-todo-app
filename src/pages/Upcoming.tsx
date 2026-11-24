import { useMemo, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, List, Plus } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { TaskSkeleton } from '../components/common/TaskSkeleton';
import { useWorkspace } from '../components/layout/AppLayout';
import { TaskRow } from '../components/tasks/TaskRow';
import { Task } from '../types/task';
import { isTaskDueThisWeek, isTaskDueToday, isTaskDueTomorrow } from '../utils/dateUtils';

export function Upcoming() {
  const {
    tasksLoading,
    activeTasks,
    projectMap,
    searchQuery,
    openNewTaskModal,
    openEditTaskModal,
    handleToggleTask,
    requestDeleteTask,
  } = useWorkspace();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredActive = useMemo(() => {
    if (!queryLower) return activeTasks;
    return activeTasks.filter(
      (t) =>
        t.title.toLowerCase().includes(queryLower) ||
        t.description.toLowerCase().includes(queryLower)
    );
  }, [activeTasks, queryLower]);

  const grouped = useMemo(() => {
    const today: Task[] = [];
    const tomorrow: Task[] = [];
    const thisWeek: Task[] = [];
    const later: Task[] = [];
    const endOfCurrentWeek = endOfWeek(new Date(), { weekStartsOn: 1 });

    for (const task of filteredActive) {
      if (!task.dueDate) continue;
      if (isTaskDueToday(task)) {
        today.push(task);
      } else if (isTaskDueTomorrow(task)) {
        tomorrow.push(task);
      } else if (isTaskDueThisWeek(task)) {
        thisWeek.push(task);
      } else if (isAfter(task.dueDate, endOfCurrentWeek)) {
        later.push(task);
      }
    }

    return { today, tomorrow, thisWeek, later };
  }, [filteredActive]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const selectedDayTasks = useMemo(
    () =>
      filteredActive.filter((t) => t.dueDate && isSameDay(t.dueDate, selectedDay)),
    [filteredActive, selectedDay]
  );

  const hasAnyGrouped =
    grouped.today.length +
      grouped.tomorrow.length +
      grouped.thisWeek.length +
      grouped.later.length >
    0;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Plan ahead across today, this week, and upcoming months.
        </p>

        <div className="inline-flex items-center gap-1 p-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode === 'list'
                ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode === 'calendar'
                ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            <span>Calendar</span>
          </button>
        </div>
      </div>

      {tasksLoading ? (
        <TaskSkeleton count={5} />
      ) : viewMode === 'list' ? (
        !hasAnyGrouped ? (
          <EmptyState
            icon={CalendarIcon}
            title="No upcoming tasks scheduled"
            description="Assign due dates to your tasks to organize your upcoming week."
            actionLabel="Schedule a task"
            onAction={() => openNewTaskModal({ dueDate: new Date() })}
          />
        ) : (
          <div className="space-y-6">
            {[
              { key: 'today', title: 'Today', items: grouped.today },
              { key: 'tomorrow', title: 'Tomorrow', items: grouped.tomorrow },
              { key: 'thisWeek', title: 'This week', items: grouped.thisWeek },
              { key: 'later', title: 'Later', items: grouped.later },
            ].map((section) => (
              <section key={section.key} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-[var(--text-secondary)]">
                    {section.title} ({section.items.length})
                  </h2>
                </div>
                {section.items.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-2 px-3 border border-[var(--border-subtle)] rounded-md bg-[var(--bg-surface)]/50">
                    No tasks scheduled for {section.title.toLowerCase()}.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                    {section.items.map((task) => (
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
            ))}
          </div>
        )
      ) : (
        <div className="space-y-5">
          {/* Calendar Header */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCurrentMonth(startOfMonth(now));
                    setSelectedDay(now);
                  }}
                  className="px-2.5 py-1 text-xs font-medium rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
                  aria-label="Previous month"
                  className="p-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-main)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                  aria-label="Next month"
                  className="p-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-main)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekday labels */}
            <div className="grid grid-cols-7 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/60">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div
                  key={d}
                  className="py-2 text-center text-[11px] font-medium text-[var(--text-muted)]"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Month Grid */}
            <div className="grid grid-cols-7 divide-x divide-y divide-[var(--border-subtle)]">
              {calendarDays.map((day) => {
                const dayTasks = filteredActive.filter(
                  (t) => t.dueDate && isSameDay(t.dueDate, day)
                );
                const inMonth = isSameMonth(day, currentMonth);
                const selected = isSameDay(day, selectedDay);
                const todayFlag = isToday(day);

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[74px] sm:min-h-[88px] p-1.5 sm:p-2 text-left flex flex-col justify-between transition-colors ${
                      selected
                        ? 'bg-[var(--bg-soft-accent)]/70'
                        : 'hover:bg-[var(--bg-surface-hover)]'
                    } ${!inMonth ? 'opacity-45' : ''}`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-mono-tabular ${
                        todayFlag
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>

                    {dayTasks.length > 0 && (
                      <div className="mt-1 space-y-0.5 w-full">
                        {dayTasks.slice(0, 2).map((t) => (
                          <p
                            key={t.id}
                            className="truncate text-[10px] sm:text-[11px] px-1 py-0.5 rounded bg-[var(--bg-main)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                          >
                            {t.title}
                          </p>
                        ))}
                        {dayTasks.length > 2 && (
                          <p className="text-[10px] font-mono-tabular text-[var(--text-muted)] pl-1">
                            +{dayTasks.length - 2} more
                          </p>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Task List */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {format(selectedDay, 'EEEE, MMMM d')} ({selectedDayTasks.length})
              </h3>
              <button
                type="button"
                onClick={() => openNewTaskModal({ dueDate: selectedDay })}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add task for this day</span>
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-4 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                No active tasks scheduled for {format(selectedDay, 'MMM d')}.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                {selectedDayTasks.map((task) => (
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
      )}
    </div>
  );
}
