import { AlertCircle, Calendar, CheckCircle2 } from 'lucide-react';
import { Project } from '../../types/project';
import { Task } from '../../types/task';
import { formatTaskDueDate, isTaskOverdue } from '../../utils/dateUtils';

interface RightPanelProps {
  todayTotal: number;
  todayDone: number;
  dailyProgressPercent: number;
  activeCount: number;
  overdueCount: number;
  weeklyTotalCompleted: number;
  upcomingTasks: Task[];
  projectMap: Map<string, Project>;
  onSelectTask: (task: Task) => void;
}

export function RightPanel({
  todayTotal,
  todayDone,
  dailyProgressPercent,
  activeCount,
  overdueCount,
  weeklyTotalCompleted,
  upcomingTasks,
  projectMap,
  onSelectTask,
}: RightPanelProps) {
  return (
    <aside className="hidden xl:block w-[290px] shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-main)] px-5 py-6 space-y-6">
      {/* Today's Progress */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[var(--text-secondary)]">
            Today&apos;s progress
          </h2>
          <span className="font-mono-tabular text-xs font-medium text-[var(--accent-primary)]">
            {dailyProgressPercent}%
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
            style={{ width: `${dailyProgressPercent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[var(--text-secondary)] tabular-nums">
          {todayTotal === 0
            ? 'No tasks scheduled for today yet.'
            : `${todayDone} of ${todayTotal} due today completed`}
        </p>
      </section>

      <div className="border-t border-[var(--border-subtle)]" />

      {/* Quick Productivity Statistics */}
      <section>
        <h2 className="text-xs font-semibold text-[var(--text-secondary)] mb-3">
          Productivity snapshot
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2.5">
            <p className="text-[11px] text-[var(--text-muted)]">Active</p>
            <p className="mt-0.5 text-base font-semibold font-mono-tabular text-[var(--text-primary)]">
              {activeCount}
            </p>
          </div>
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2.5">
            <p className="text-[11px] text-[var(--text-muted)]">Overdue</p>
            <p
              className={`mt-0.5 text-base font-semibold font-mono-tabular ${
                overdueCount > 0 ? 'text-[var(--danger)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {overdueCount}
            </p>
          </div>
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2.5">
            <p className="text-[11px] text-[var(--text-muted)]">7d done</p>
            <p className="mt-0.5 text-base font-semibold font-mono-tabular text-[var(--success)]">
              {weeklyTotalCompleted}
            </p>
          </div>
        </div>
      </section>

      <div className="border-t border-[var(--border-subtle)]" />

      {/* Upcoming Deadlines */}
      <section>
        <h2 className="text-xs font-semibold text-[var(--text-secondary)] mb-2.5">
          Upcoming deadlines
        </h2>
        {upcomingTasks.length === 0 ? (
          <div className="flex items-center gap-2 py-3 text-xs text-[var(--text-muted)]">
            <CheckCircle2 className="h-4 w-4 text-[var(--success)] shrink-0" />
            <span>No upcoming deadlines</span>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {upcomingTasks.map((task) => {
              const overdue = isTaskOverdue(task);
              const project = task.projectId ? projectMap.get(task.projectId) : undefined;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onSelectTask(task)}
                  className="w-full text-left px-3 py-2.5 hover:bg-[var(--bg-surface-hover)] transition-colors"
                >
                  <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {task.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 font-mono-tabular ${
                        overdue ? 'text-[var(--danger)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {overdue ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <Calendar className="h-3 w-3 text-[var(--text-muted)]" />
                      )}
                      {formatTaskDueDate(task.dueDate, task.dueTime)}
                    </span>
                    {project && (
                      <>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span className="truncate text-[var(--text-secondary)]">
                          {project.name}
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </aside>
  );
}
