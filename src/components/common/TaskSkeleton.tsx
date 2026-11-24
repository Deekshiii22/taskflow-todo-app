export function TaskSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-surface)] overflow-hidden">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex items-start gap-3 px-4 py-3 animate-pulse">
          <div className="mt-0.5 h-4 w-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] shrink-0" />
          <div className="flex-1 space-y-2 min-w-0">
            <div className="h-4 w-2/3 rounded bg-[var(--bg-main)]" />
            <div className="h-3 w-1/3 rounded bg-[var(--bg-main)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
