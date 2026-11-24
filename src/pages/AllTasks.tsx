import { useMemo, useState } from 'react';
import { ArrowUpDown, Layers, Search, X } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { TaskSkeleton } from '../components/common/TaskSkeleton';
import { useWorkspace } from '../components/layout/AppLayout';
import { QuickAddTask } from '../components/tasks/QuickAddTask';
import { TaskRow } from '../components/tasks/TaskRow';
import { TaskPriority } from '../types/task';

type StatusFilter = 'all' | 'active' | 'completed';
type PriorityFilter = 'all' | TaskPriority;
type SortField = 'dueDate' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export function AllTasks() {
  const {
    tasks,
    tasksLoading,
    projects,
    projectMap,
    searchQuery,
    setSearchQuery,
    openNewTaskModal,
    openEditTaskModal,
    handleAddTask,
    handleToggleTask,
    requestDeleteTask,
  } = useWorkspace();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortField>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredAndSorted = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (projectFilter === 'unassigned' && task.projectId !== null) return false;
      if (
        projectFilter !== 'all' &&
        projectFilter !== 'unassigned' &&
        task.projectId !== projectFilter
      ) {
        return false;
      }
      if (queryLower) {
        const matchesTitle = task.title.toLowerCase().includes(queryLower);
        const matchesDesc = task.description.toLowerCase().includes(queryLower);
        const matchesTags = task.tags.some((t) => t.toLowerCase().includes(queryLower));
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'dueDate') {
        if (a.dueDate && b.dueDate) {
          const diff = a.dueDate.getTime() - b.dueDate.getTime();
          if (diff !== 0) return sortOrder === 'asc' ? diff : -diff;
        } else if (a.dueDate && !b.dueDate) {
          return -1;
        } else if (!a.dueDate && b.dueDate) {
          return 1;
        }
      }
      const createdDiff = a.createdAt.getTime() - b.createdAt.getTime();
      return sortOrder === 'asc' ? createdDiff : -createdDiff;
    });
  }, [tasks, statusFilter, priorityFilter, projectFilter, queryLower, sortBy, sortOrder]);

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    projectFilter !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setProjectFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-5">
      <QuickAddTask projects={projects} onAddTask={handleAddTask} />

      {/* Search & Filter Controls */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Status segmented filter */}
          <div className="inline-flex items-center gap-1 p-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)]">
            {(['all', 'active', 'completed'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-xs font-medium rounded capitalize transition-colors ${
                  statusFilter === status
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search input inline for convenient filtering */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by text or #tag..."
                aria-label="Filter tasks by keyword"
                className="w-44 sm:w-48 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-8 pr-7 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear filter text"
                  className="absolute right-2 top-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
              aria-label="Filter by priority"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>

            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              aria-label="Filter by project"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none max-w-[150px]"
            >
              <option value="all">All projects</option>
              <option value="unassigned">Unassigned</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] overflow-hidden">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortField)}
                aria-label="Sort by field"
                className="bg-transparent px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
              >
                <option value="dueDate" className="bg-[var(--bg-surface)]">
                  Sort: Due date
                </option>
                <option value="createdAt" className="bg-[var(--bg-surface)]">
                  Sort: Created date
                </option>
              </select>
              <button
                type="button"
                onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
                aria-label={`Sort order ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
                title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                className="px-2 py-1.5 border-l border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span className="font-mono-tabular">
            Showing {filteredAndSorted.length} of {tasks.length} tasks
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[var(--accent-primary)] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      {tasksLoading ? (
        <TaskSkeleton count={6} />
      ) : filteredAndSorted.length === 0 ? (
        <EmptyState
          icon={Layers}
          title={hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'Create your first task using the quick add bar above.'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : 'New task'}
          onAction={hasActiveFilters ? resetFilters : () => openNewTaskModal()}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {filteredAndSorted.map((task) => (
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
    </div>
  );
}
