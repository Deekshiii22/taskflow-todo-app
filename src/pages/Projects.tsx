import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Edit3,
  FolderKanban,
  Plus,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { TaskSkeleton } from '../components/common/TaskSkeleton';
import { useWorkspace } from '../components/layout/AppLayout';
import { QuickAddTask } from '../components/tasks/QuickAddTask';
import { TaskRow } from '../components/tasks/TaskRow';

export function Projects() {
  const { projectId } = useParams<{ projectId?: string }>();
  const {
    tasks,
    tasksLoading,
    projects,
    projectMap,
    projectsLoading,
    searchQuery,
    openNewTaskModal,
    openEditTaskModal,
    handleAddTask,
    handleToggleTask,
    requestDeleteTask,
    openNewProjectModal,
    openEditProjectModal,
    requestDeleteProject,
  } = useWorkspace();

  const [completedOpen, setCompletedOpen] = useState(false);
  const queryLower = searchQuery.trim().toLowerCase();

  const selectedProject = projectId ? projectMap.get(projectId) : undefined;

  const projectTasks = useMemo(() => {
    if (!projectId) return { active: [], completed: [] };
    const matching = tasks.filter((t) => {
      if (t.projectId !== projectId) return false;
      if (!queryLower) return true;
      return (
        t.title.toLowerCase().includes(queryLower) ||
        t.description.toLowerCase().includes(queryLower)
      );
    });
    return {
      active: matching.filter((t) => !t.completed),
      completed: matching.filter((t) => t.completed),
    };
  }, [tasks, projectId, queryLower]);

  // Single Project Detail View
  if (projectId) {
    if (projectsLoading) {
      return <TaskSkeleton count={4} />;
    }

    if (!selectedProject) {
      return (
        <EmptyState
          icon={FolderKanban}
          title="Project not found"
          description="This project may have been deleted or moved."
          actionLabel="Back to all projects"
          onAction={() => {
            window.history.back();
          }}
        />
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/projects"
              aria-label="All projects"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <span
              className="h-3.5 w-3.5 rounded-[4px] shrink-0"
              style={{ backgroundColor: selectedProject.color }}
            />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-[var(--text-primary)] truncate">
                {selectedProject.name}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-mono-tabular">
                {projectTasks.active.length} active · {projectTasks.completed.length} completed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEditProjectModal(selectedProject)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-main)] transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => requestDeleteProject(selectedProject)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <QuickAddTask
          projects={projects}
          defaultProjectId={selectedProject.id}
          onAddTask={handleAddTask}
          placeholder={`Add a task to ${selectedProject.name}...`}
        />

        {tasksLoading ? (
          <TaskSkeleton count={4} />
        ) : projectTasks.active.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title={`No active tasks in ${selectedProject.name}`}
            description="Create a task for this project using the quick add bar or New Task button."
            actionLabel="Add project task"
            onAction={() => openNewTaskModal({ projectId: selectedProject.id })}
          />
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {projectTasks.active.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                project={selectedProject}
                onToggleComplete={handleToggleTask}
                onEdit={openEditTaskModal}
                onDelete={requestDeleteTask}
              />
            ))}
          </div>
        )}

        {projectTasks.completed.length > 0 && (
          <section className="space-y-2.5">
            <button
              type="button"
              onClick={() => setCompletedOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {completedOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>Completed ({projectTasks.completed.length})</span>
            </button>

            {completedOpen && (
              <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                {projectTasks.completed.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    project={selectedProject}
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
    );
  }

  // All Projects Management View
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--text-secondary)]">
          Organize tasks into focused projects with custom color markers.
        </p>
        <button
          type="button"
          onClick={openNewProjectModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </button>
      </div>

      {projectsLoading ? (
        <TaskSkeleton count={3} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create projects like Personal, Work, or College to keep your tasks grouped."
          actionLabel="Create first project"
          onAction={openNewProjectModal}
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {projects.map((proj) => {
            const totalForProj = tasks.filter((t) => t.projectId === proj.id);
            const activeCount = totalForProj.filter((t) => !t.completed).length;
            const doneCount = totalForProj.filter((t) => t.completed).length;

            return (
              <div
                key={proj.id}
                className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-[var(--bg-surface-hover)] transition-colors"
              >
                <Link
                  to={`/projects/${proj.id}`}
                  className="flex items-center gap-3 min-w-0 flex-1"
                >
                  <span
                    className="h-3.5 w-3.5 rounded-[4px] shrink-0"
                    style={{ backgroundColor: proj.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {proj.name}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] font-mono-tabular">
                      {activeCount} active · {doneCount} completed
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditProjectModal(proj)}
                    aria-label={`Edit ${proj.name}`}
                    className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => requestDeleteProject(proj)}
                    aria-label={`Delete ${proj.name}`}
                    className="p-1.5 rounded-md text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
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
