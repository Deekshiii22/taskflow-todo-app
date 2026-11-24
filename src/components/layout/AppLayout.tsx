import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { isFuture, isToday } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useProjects } from '../../hooks/useProjects';
import { useTasks } from '../../hooks/useTasks';
import { createProject, deleteProjectWithTasks, updateProject } from '../../services/projectService';
import { createTask, deleteTask, toggleTaskCompletion } from '../../services/taskService';
import { Project, ProjectInput } from '../../types/project';
import { Task, TaskInput } from '../../types/task';
import { DayCompletionStat } from '../../utils/dateUtils';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { DeleteProjectDialog } from '../projects/DeleteProjectDialog';
import { ProjectModal } from '../projects/ProjectModal';
import { TaskModal } from '../tasks/TaskModal';
import { RightPanel } from './RightPanel';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';

interface WorkspaceContextValue {
  tasks: Task[];
  tasksLoading: boolean;
  tasksError: string | null;
  projects: Project[];
  projectMap: Map<string, Project>;
  projectsLoading: boolean;
  activeTasks: Task[];
  completedTasks: Task[];
  overdueTasks: Task[];
  dueTodayTasks: Task[];
  myDayCount: number;
  todayTotal: number;
  todayDone: number;
  dailyProgressPercent: number;
  weeklyStats: DayCompletionStat[];
  weeklyTotalCompleted: number;
  projectActiveCounts: Record<string, number>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  openNewTaskModal: (opts?: { projectId?: string | null; dueDate?: Date | null }) => void;
  openEditTaskModal: (task: Task) => void;
  handleAddTask: (input: TaskInput) => Promise<void>;
  handleToggleTask: (task: Task) => Promise<void>;
  requestDeleteTask: (task: Task) => void;
  openNewProjectModal: () => void;
  openEditProjectModal: (project: Project) => void;
  requestDeleteProject: (project: Project) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within AppLayout');
  }
  return ctx;
}

const SIDEBAR_STORAGE_KEY = 'taskflow_sidebar_collapsed';
const RIGHT_PANEL_STORAGE_KEY = 'taskflow_right_panel_open';

export function AppLayout() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  const tasksState = useTasks();
  const projectsState = useProjects();

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [rightPanelOpen, setRightPanelOpen] = useState<boolean>(() => {
    try {
      const val = window.localStorage.getItem(RIGHT_PANEL_STORAGE_KEY);
      return val === null ? true : val === 'true';
    } catch {
      return true;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Task Modal State
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultTaskProjectId, setDefaultTaskProjectId] = useState<string | null>(null);
  const [defaultTaskDueDate, setDefaultTaskDueDate] = useState<Date | null>(null);

  // Delete Task Confirmation State
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState(false);

  // Project Modal State
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleRightPanel = () => {
    setRightPanelOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(RIGHT_PANEL_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const openNewTaskModal = useCallback(
    (opts?: { projectId?: string | null; dueDate?: Date | null }) => {
      setEditingTask(null);
      setDefaultTaskProjectId(opts?.projectId ?? null);
      setDefaultTaskDueDate(opts?.dueDate ?? null);
      setTaskModalOpen(true);
    },
    []
  );

  const openEditTaskModal = useCallback((task: Task) => {
    setEditingTask(task);
    setDefaultTaskProjectId(null);
    setDefaultTaskDueDate(null);
    setTaskModalOpen(true);
  }, []);

  // Global keyboard shortcuts: N = New Task, / = Focus Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || taskModalOpen || projectModalOpen || taskToDelete || projectToDelete) {
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        openNewTaskModal();
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openNewTaskModal, taskModalOpen, projectModalOpen, taskToDelete, projectToDelete]);

  const handleAddTask = useCallback(
    async (input: TaskInput) => {
      if (!user) return;
      try {
        await createTask(user.uid, input);
        showToast('Task created', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to create task', 'error');
        throw err;
      }
    },
    [user, showToast]
  );

  const handleToggleTask = useCallback(
    async (task: Task) => {
      if (!user) return;
      try {
        await toggleTaskCompletion(user.uid, task.id, !task.completed);
        showToast(
          !task.completed ? 'Task completed' : 'Task restored to active',
          'success'
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update task', 'error');
      }
    },
    [user, showToast]
  );

  const confirmDeleteTask = async () => {
    if (!user || !taskToDelete) return;
    setDeletingTask(true);
    try {
      await deleteTask(user.uid, taskToDelete.id);
      showToast('Task deleted', 'success');
      setTaskToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete task', 'error');
    } finally {
      setDeletingTask(false);
    }
  };

  const openNewProjectModal = useCallback(() => {
    setEditingProject(null);
    setProjectModalOpen(true);
  }, []);

  const openEditProjectModal = useCallback((project: Project) => {
    setEditingProject(project);
    setProjectModalOpen(true);
  }, []);

  const handleSaveProject = async (data: ProjectInput, existing?: Project) => {
    if (!user) return;
    if (existing) {
      await updateProject(user.uid, existing.id, data);
      showToast('Project updated', 'success');
    } else {
      await createProject(user.uid, data);
      showToast('Project created', 'success');
    }
  };

  const confirmDeleteProject = async (action: 'unassign' | 'delete') => {
    if (!user || !projectToDelete) return;
    setDeletingProject(true);
    try {
      const associatedIds = tasksState.tasks
        .filter((t) => t.projectId === projectToDelete.id)
        .map((t) => t.id);
      await deleteProjectWithTasks(user.uid, projectToDelete.id, action, associatedIds);
      showToast(
        action === 'delete'
          ? 'Project and associated tasks deleted'
          : 'Project deleted and tasks moved to unassigned',
        'success'
      );
      setProjectToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete project', 'error');
    } finally {
      setDeletingProject(false);
    }
  };

  const upcomingCount = useMemo(
    () =>
      tasksState.activeTasks.filter(
        (t) => t.dueDate && (isToday(t.dueDate) || isFuture(t.dueDate))
      ).length,
    [tasksState.activeTasks]
  );

  const upcomingDeadlines = useMemo(
    () =>
      tasksState.activeTasks
        .filter((t) => t.dueDate !== null)
        .slice(0, 5),
    [tasksState.activeTasks]
  );

  const pageTitle = useMemo(() => {
    const p = location.pathname;
    if (p === '/overview') return 'Overview';
    if (p === '/my-day') return 'My Day';
    if (p === '/upcoming') return 'Upcoming';
    if (p === '/tasks') return 'All Tasks';
    if (p === '/completed') return 'Completed';
    if (p === '/settings') return 'Settings';
    if (p === '/projects') return 'Projects';
    if (p.startsWith('/projects/')) {
      const id = p.replace('/projects/', '');
      return projectsState.projectMap.get(id)?.name ?? 'Project';
    }
    return 'TaskFlow';
  }, [location.pathname, projectsState.projectMap]);

  const projectTasksCountForDelete = useMemo(() => {
    if (!projectToDelete) return 0;
    return tasksState.tasks.filter((t) => t.projectId === projectToDelete.id).length;
  }, [projectToDelete, tasksState.tasks]);

  const contextValue: WorkspaceContextValue = {
    tasks: tasksState.tasks,
    tasksLoading: tasksState.loading,
    tasksError: tasksState.error,
    projects: projectsState.projects,
    projectMap: projectsState.projectMap,
    projectsLoading: projectsState.loading,
    activeTasks: tasksState.activeTasks,
    completedTasks: tasksState.completedTasks,
    overdueTasks: tasksState.overdueTasks,
    dueTodayTasks: tasksState.dueTodayTasks,
    myDayCount: tasksState.myDayCount,
    todayTotal: tasksState.todayTotal,
    todayDone: tasksState.todayDone,
    dailyProgressPercent: tasksState.dailyProgressPercent,
    weeklyStats: tasksState.weeklyStats,
    weeklyTotalCompleted: tasksState.weeklyTotalCompleted,
    projectActiveCounts: tasksState.projectActiveCounts,
    searchQuery,
    setSearchQuery,
    openNewTaskModal,
    openEditTaskModal,
    handleAddTask,
    handleToggleTask,
    requestDeleteTask: setTaskToDelete,
    openNewProjectModal,
    openEditProjectModal,
    requestDeleteProject: setProjectToDelete,
  };

  return (
    <WorkspaceContext.Provider value={contextValue}>
      <div className="min-h-screen flex bg-[var(--bg-main)] text-[var(--text-primary)]">
        <Sidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onToggleCollapse={toggleSidebarCollapse}
          onCloseMobile={() => setMobileMenuOpen(false)}
          projects={projectsState.projects}
          projectCounts={tasksState.projectActiveCounts}
          counts={{
            myDay: tasksState.myDayCount,
            upcoming: upcomingCount,
            active: tasksState.activeTasks.length,
            completed: tasksState.completedTasks.length,
          }}
          onNewProject={openNewProjectModal}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopHeader
            pageTitle={pageTitle}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenNewTask={() => openNewTaskModal()}
            showRightPanelToggle
            rightPanelOpen={rightPanelOpen}
            onToggleRightPanel={toggleRightPanel}
          />

          <div className="flex-1 flex min-w-0">
            <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6">
              <div className="mx-auto max-w-4xl">
                <Outlet />
              </div>
            </main>

            {rightPanelOpen && (
              <RightPanel
                todayTotal={tasksState.todayTotal}
                todayDone={tasksState.todayDone}
                dailyProgressPercent={tasksState.dailyProgressPercent}
                activeCount={tasksState.activeTasks.length}
                overdueCount={tasksState.overdueTasks.length}
                weeklyTotalCompleted={tasksState.weeklyTotalCompleted}
                upcomingTasks={upcomingDeadlines}
                projectMap={projectsState.projectMap}
                onSelectTask={openEditTaskModal}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals & Dialogs */}
      <TaskModal
        open={taskModalOpen}
        task={editingTask}
        projects={projectsState.projects}
        defaultProjectId={defaultTaskProjectId}
        defaultDueDate={defaultTaskDueDate}
        onClose={() => setTaskModalOpen(false)}
        onRequestDelete={setTaskToDelete}
      />

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete task"
        description={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        destructive
        loading={deletingTask}
        onConfirm={confirmDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />

      <ProjectModal
        open={projectModalOpen}
        project={editingProject}
        onClose={() => setProjectModalOpen(false)}
        onSave={handleSaveProject}
      />

      <DeleteProjectDialog
        open={Boolean(projectToDelete)}
        project={projectToDelete}
        taskCount={projectTasksCountForDelete}
        loading={deletingProject}
        onConfirm={confirmDeleteProject}
        onCancel={() => setProjectToDelete(null)}
      />
    </WorkspaceContext.Provider>
  );
}
