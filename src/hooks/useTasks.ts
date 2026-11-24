import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToTasks } from '../services/taskService';
import { Task } from '../types/task';
import {
  getLast7DaysCompletionStats,
  isTaskDueToday,
  isTaskOverdue,
  sortTasksIntelligently,
} from '../utils/dateUtils';

export function useTasks() {
  const { user, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const unsubscribe = subscribeToTasks(
      user.uid,
      (nextTasks) => {
        setTasks(sortTasksIntelligently(nextTasks));
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, authLoading]);

  const metrics = useMemo(() => {
    const activeTasks = tasks.filter((t) => !t.completed);
    const completedTasks = tasks.filter((t) => t.completed);
    const overdueTasks = tasks.filter((t) => isTaskOverdue(t));
    const dueTodayTasks = tasks.filter((t) => isTaskDueToday(t));
    const dueTodayCompleted = dueTodayTasks.filter((t) => t.completed);

    // My Day tasks = due today (active + completed) + active overdue
    const myDayCount =
      dueTodayTasks.filter((t) => !t.completed).length + overdueTasks.length;

    const todayTotal = dueTodayTasks.length;
    const todayDone = dueTodayCompleted.length;
    const dailyProgressPercent =
      todayTotal === 0 ? 0 : Math.round((todayDone / todayTotal) * 100);

    const weeklyStats = getLast7DaysCompletionStats(tasks);
    const weeklyTotalCompleted = weeklyStats.reduce((sum, d) => sum + d.count, 0);

    const projectActiveCounts: Record<string, number> = {};
    for (const task of activeTasks) {
      if (task.projectId) {
        projectActiveCounts[task.projectId] =
          (projectActiveCounts[task.projectId] ?? 0) + 1;
      }
    }

    return {
      activeTasks,
      completedTasks,
      overdueTasks,
      dueTodayTasks,
      dueTodayCompleted,
      myDayCount,
      todayTotal,
      todayDone,
      dailyProgressPercent,
      weeklyStats,
      weeklyTotalCompleted,
      projectActiveCounts,
    };
  }, [tasks]);

  return {
    tasks,
    loading,
    error,
    ...metrics,
  };
}
