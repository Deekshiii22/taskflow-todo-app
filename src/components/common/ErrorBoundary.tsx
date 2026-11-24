import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let parsedError: string | null = null;
      try {
        const obj = JSON.parse(this.state.message);
        if (obj && typeof obj.error === 'string') {
          parsedError = `${obj.error}${obj.path ? ` (${obj.operationType} on ${obj.path})` : ''}`;
        }
      } catch {
        // Not JSON
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-main)] text-[var(--text-primary)]">
          <div className="max-w-md w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center gap-3 text-[var(--danger)]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h1 className="text-base font-semibold">Something went wrong</h1>
            </div>
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed break-words">
              {parsedError || this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-md bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Reload TaskFlow
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function FirebaseSetupNotice() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-main)] text-[var(--text-primary)]">
      <div className="max-w-lg w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h1 className="text-lg font-semibold">Firebase Configuration Required</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          TaskFlow requires a valid <code className="font-mono-tabular text-xs px-1 py-0.5 rounded bg-[var(--bg-main)]">firebase-applet-config.json</code> file in the project root with Firebase Authentication and Cloud Firestore enabled.
        </p>
        <ol className="mt-4 space-y-2 text-sm text-[var(--text-secondary)] list-decimal list-inside">
          <li>Provision Firebase via AI Studio or create a Firebase project.</li>
          <li>Enable Google and Email/Password sign-in methods in Firebase Authentication.</li>
          <li>Deploy the included <code className="font-mono-tabular text-xs px-1 py-0.5 rounded bg-[var(--bg-main)]">firestore.rules</code> to your Firestore database.</li>
        </ol>
      </div>
    </div>
  );
}
