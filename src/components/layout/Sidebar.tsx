import { NavLink, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Project } from '../../types/project';
import { TaskFlowLogo } from '../common/TaskFlowLogo';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  projects: Project[];
  projectCounts: Record<string, number>;
  counts: {
    myDay: number;
    upcoming: number;
    active: number;
    completed: number;
  };
  onNewProject: () => void;
}

export function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  projects,
  projectCounts,
  counts,
  onNewProject,
}: SidebarProps) {
  const { user, profile, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { to: '/overview', label: 'Overview', icon: LayoutDashboard, count: undefined },
    { to: '/my-day', label: 'My Day', icon: Sun, count: counts.myDay },
    { to: '/upcoming', label: 'Upcoming', icon: CalendarDays, count: counts.upcoming },
    { to: '/tasks', label: 'All Tasks', icon: Layers, count: counts.active },
    { to: '/completed', label: 'Completed', icon: CheckCircle2, count: counts.completed },
  ];

  const displayName =
    profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'User';
  const email = profile?.email || user?.email || '';
  const initial = displayName.charAt(0).toUpperCase();

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] select-none">
        {/* Brand Header */}
        <div
          className={`flex h-14 items-center border-b border-[var(--border-subtle)] px-3.5 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <NavLink
            to="/overview"
            onClick={onCloseMobile}
            className="focus-visible:outline-none rounded-md"
          >
            <TaskFlowLogo size={22} showText={!isCompact} />
          </NavLink>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)] transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {isCompact && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)] transition-colors"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Primary Navigation */}
        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          <div className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  title={isCompact ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-main)]/60 hover:text-[var(--text-primary)]'
                    } ${isCompact ? 'justify-center px-2' : ''}`
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </span>
                  {!isCompact && item.count !== undefined && item.count > 0 && (
                    <span className="font-mono-tabular text-[11px] text-[var(--text-muted)] pl-2">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Projects Section */}
          <div>
            {!isCompact ? (
              <div className="flex items-center justify-between px-2.5 mb-1.5">
                <NavLink
                  to="/projects"
                  onClick={onCloseMobile}
                  className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-wide text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <FolderKanban className="h-3.5 w-3.5" />
                  <span>Projects</span>
                </NavLink>
                <button
                  type="button"
                  onClick={onNewProject}
                  aria-label="Create new project"
                  title="Create new project"
                  className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex justify-center mb-1.5">
                <NavLink
                  to="/projects"
                  onClick={onCloseMobile}
                  title="Projects"
                  className={`rounded-md p-2 transition-colors ${
                    location.pathname.startsWith('/projects')
                      ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-main)]/60'
                  }`}
                >
                  <FolderKanban className="h-4 w-4" />
                </NavLink>
              </div>
            )}

            <div className="space-y-0.5">
              {projects.map((proj) => {
                const count = projectCounts[proj.id] ?? 0;
                return (
                  <NavLink
                    key={proj.id}
                    to={`/projects/${proj.id}`}
                    onClick={onCloseMobile}
                    title={isCompact ? proj.name : undefined}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)] font-medium'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-main)]/60 hover:text-[var(--text-primary)]'
                      } ${isCompact ? 'justify-center px-2' : ''}`
                    }
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                        style={{ backgroundColor: proj.color }}
                      />
                      {!isCompact && <span className="truncate">{proj.name}</span>}
                    </span>
                    {!isCompact && count > 0 && (
                      <span className="font-mono-tabular text-[11px] text-[var(--text-muted)] pl-2">
                        {count}
                      </span>
                    )}
                  </NavLink>
                );
              })}

              {!isCompact && (
                <button
                  type="button"
                  onClick={() => {
                    onCloseMobile();
                    onNewProject();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-[var(--text-muted)] hover:bg-[var(--bg-main)]/60 hover:text-[var(--text-primary)] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Create New Project</span>
                </button>
              )}
            </div>
          </div>
        </nav>

        {/* Bottom Section: Settings, Profile, Sign Out */}
        <div className="border-t border-[var(--border-subtle)] p-2.5 space-y-1">
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            title={isCompact ? 'Settings' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-main)]/60 hover:text-[var(--text-primary)]'
              } ${isCompact ? 'justify-center px-2' : ''}`
            }
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!isCompact && <span>Settings</span>}
          </NavLink>

          <div
            className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 ${
              isCompact ? 'justify-center px-1' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-md object-cover border border-[var(--border-subtle)] shrink-0"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--bg-soft-accent)] text-[var(--accent-primary)] text-xs font-semibold shrink-0">
                  {initial}
                </div>
              )}
              {!isCompact && (
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">{email}</p>
                </div>
              )}
            </div>
            {!isCompact && (
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--danger)] transition-colors shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>

          {isCompact && (
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
              className="flex w-full items-center justify-center rounded-md p-2 text-[var(--text-muted)] hover:bg-[var(--bg-main)] hover:text-[var(--danger)] transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[64px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[82vw] h-full z-10">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
