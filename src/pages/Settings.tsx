import React, { useEffect, useState } from 'react';
import { Keyboard, LogOut, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { VALIDATION_LIMITS } from '../utils/validation';

export function Settings() {
  const { user, profile, updateUserName, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
  }, [profile?.displayName, user?.displayName]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (!trimmed) {
      showToast('Display name cannot be empty', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateUserName(trimmed);
      showToast('Profile updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Profile */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <User className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
            >
              Display name
            </label>
            <input
              id="settings-name"
              type="text"
              maxLength={VALIDATION_LIMITS.DISPLAY_NAME_MAX}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Email address
            </label>
            <input
              type="email"
              disabled
              value={profile?.email || user?.email || ''}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 px-3 py-2 text-sm text-[var(--text-muted)] cursor-not-allowed"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-medium rounded-md bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3.5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Appearance</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Choose between the calm daylight canvas and low-glare dark mode.
        </p>

        <div className="grid grid-cols-2 gap-3 max-w-sm">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-xs font-medium transition-colors ${
              theme === 'light'
                ? 'border-[var(--accent-primary)] bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-main)]'
            }`}
          >
            <Sun className="h-4 w-4" />
            <span>Light mode</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-xs font-medium transition-colors ${
              theme === 'dark'
                ? 'border-[var(--accent-primary)] bg-[var(--bg-soft-accent)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-main)]'
            }`}
          >
            <Moon className="h-4 w-4" />
            <span>Dark mode</span>
          </button>
        </div>
      </section>

      {/* Keyboard Shortcuts */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <Keyboard className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Keyboard shortcuts
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] text-xs">
          <div className="flex items-center justify-between py-2">
            <span className="text-[var(--text-secondary)]">Create a new task</span>
            <kbd className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono-tabular text-[var(--text-primary)]">
              N
            </kbd>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[var(--text-secondary)]">Focus task search</span>
            <kbd className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono-tabular text-[var(--text-primary)]">
              /
            </kbd>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[var(--text-secondary)]">Close open modal or dialog</span>
            <kbd className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] font-mono-tabular text-[var(--text-primary)]">
              Esc
            </kbd>
          </div>
        </div>
      </section>

      {/* Account Sign Out */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Session</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Sign out of TaskFlow on this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border border-[var(--border-subtle)] text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors whitespace-nowrap"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
