import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Menu, Moon, PanelRight, Plus, Search, Settings, Sun, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getGreeting } from '../../utils/dateUtils';

interface TopHeaderProps {
  pageTitle: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onOpenMobileMenu: () => void;
  onOpenNewTask: () => void;
  showRightPanelToggle?: boolean;
  rightPanelOpen?: boolean;
  onToggleRightPanel?: () => void;
}

export function TopHeader({
  pageTitle,
  searchQuery,
  onSearchChange,
  searchInputRef,
  onOpenMobileMenu,
  onOpenNewTask,
  showRightPanelToggle = false,
  rightPanelOpen = true,
  onToggleRightPanel,
}: TopHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const todayFormatted = format(new Date(), 'EEEE, MMMM d');
  const greeting = getGreeting();

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="truncate">{greeting}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular whitespace-nowrap">{todayFormatted}</span>
            </div>
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] truncate">
              {pageTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Search Input */}
          <div className="relative hidden md:flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks ( / )"
              aria-label="Search tasks"
              className="w-48 lg:w-60 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-7 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/settings"
            aria-label="Settings"
            title="Settings"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Settings className="h-4 w-4" />
          </Link>

          {showRightPanelToggle && onToggleRightPanel && (
            <button
              type="button"
              onClick={onToggleRightPanel}
              aria-label={rightPanelOpen ? 'Hide summary panel' : 'Show summary panel'}
              title={rightPanelOpen ? 'Hide summary panel' : 'Show summary panel'}
              className={`hidden xl:flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] transition-colors ${
                rightPanelOpen
                  ? 'bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PanelRight className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 text-xs sm:text-[13px] font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="mt-2.5 md:hidden relative flex items-center">
        <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks..."
          aria-label="Search tasks"
          className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-7 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </header>
  );
}
