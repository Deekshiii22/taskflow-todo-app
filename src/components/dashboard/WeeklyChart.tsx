import { DayCompletionStat } from '../../utils/dateUtils';

interface WeeklyChartProps {
  stats: DayCompletionStat[];
}

export function WeeklyChart({ stats }: WeeklyChartProps) {
  const maxCount = Math.max(1, ...stats.map((s) => s.count));

  return (
    <div className="flex items-end justify-between gap-2 h-28 pt-4">
      {stats.map((day, idx) => {
        const heightPercent = day.count === 0 ? 6 : Math.max(14, Math.round((day.count / maxCount) * 100));
        const isTodayCol = idx === stats.length - 1;
        return (
          <div
            key={day.label}
            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
            title={`${day.label}: ${day.count} completed`}
          >
            <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)] opacity-80 group-hover:opacity-100">
              {day.count}
            </span>
            <div className="w-full flex items-end justify-center flex-1">
              <div
                className={`w-full max-w-[26px] rounded-t-[4px] transition-all duration-200 ${
                  day.count === 0
                    ? 'bg-[var(--border-subtle)]'
                    : isTodayCol
                    ? 'bg-[var(--accent-primary)]'
                    : 'bg-[var(--accent-primary)]/55 group-hover:bg-[var(--accent-primary)]/80'
                }`}
                style={{ height: `${heightPercent}%` }}
              />
            </div>
            <span
              className={`text-[11px] font-medium ${
                isTodayCol ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {day.shortLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}
