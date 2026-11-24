import {
  addDays,
  endOfDay,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isToday,
  isTomorrow,
  isWithinInterval,
  startOfDay,
  subDays,
} from 'date-fns';
import { Task } from '../types/task';

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.completed || !task.dueDate) return false;
  return isBefore(endOfDay(task.dueDate), startOfDay(now));
}

export function isTaskDueToday(task: Task): boolean {
  if (!task.dueDate) return false;
  return isToday(task.dueDate);
}

export function isTaskDueTomorrow(task: Task): boolean {
  if (!task.dueDate) return false;
  return isTomorrow(task.dueDate);
}

export function isTaskDueThisWeek(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate) return false;
  const start = addDays(startOfDay(now), 2);
  const end = endOfWeek(now, { weekStartsOn: 1 });
  if (isBefore(end, start)) return false;
  return isWithinInterval(task.dueDate, { start, end });
}

export function formatTaskDueDate(dueDate: Date | null, dueTime: string | null): string {
  if (!dueDate) return '';
  let dateLabel: string;
  if (isToday(dueDate)) {
    dateLabel = 'Today';
  } else if (isTomorrow(dueDate)) {
    dateLabel = 'Tomorrow';
  } else if (isSameDay(dueDate, subDays(new Date(), 1))) {
    dateLabel = 'Yesterday';
  } else {
    dateLabel = format(dueDate, 'MMM d');
  }
  return dueTime ? `${dateLabel} · ${dueTime}` : dateLabel;
}

export interface DayCompletionStat {
  date: Date;
  label: string;
  shortLabel: string;
  count: number;
}

export function getLast7DaysCompletionStats(tasks: Task[], now: Date = new Date()): DayCompletionStat[] {
  const stats: DayCompletionStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = startOfDay(subDays(now, i));
    const count = tasks.filter(
      (t) => t.completed && t.completedAt && isSameDay(t.completedAt, day)
    ).length;
    stats.push({
      date: day,
      label: format(day, 'EEE, MMM d'),
      shortLabel: format(day, 'EEE'),
      count,
    });
  }
  return stats;
}

export function sortTasksIntelligently(tasks: Task[]): Task[] {
  const priorityWeight: Record<Task['priority'], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (a.dueDate && b.dueDate) {
      const diff = startOfDay(a.dueDate).getTime() - startOfDay(b.dueDate).getTime();
      if (diff !== 0) return diff;
      if (a.dueTime && b.dueTime && a.dueTime !== b.dueTime) {
        return a.dueTime.localeCompare(b.dueTime);
      }
      if (a.dueTime && !b.dueTime) return -1;
      if (!a.dueTime && b.dueTime) return 1;
    } else if (a.dueDate && !b.dueDate) {
      return -1;
    } else if (!a.dueDate && b.dueDate) {
      return 1;
    }

    const pDiff = priorityWeight[a.priority] - priorityWeight[b.priority];
    if (pDiff !== 0) return pDiff;

    return b.createdAt.getTime() - a.createdAt.getTime();
  });
}
