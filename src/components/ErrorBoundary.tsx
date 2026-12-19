import React from 'react';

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

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Something went wrong while loading this section.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed?.error) {
          friendlyMessage = `Studio data check (${parsed.operationType ?? 'operation'}): ${parsed.error}`;
        }
      } catch {
        friendlyMessage = this.state.message;
      }

      return (
        <div className="min-h-screen bg-[#FAF6EC] text-[#111111] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#FFFDF8] border border-[#111111]/15 rounded-2xl p-8 shadow-sm">
            <p className="text-xs font-mono tracking-wide text-[#9A6B16] mb-2">
              Shubham Digital Studio
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight mb-3">
              Unable to complete request
            </h1>
            <p className="text-sm text-[#111111]/75 leading-relaxed mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#111111] text-[#FAF6EC] text-sm font-semibold hover:bg-[#9A6B16] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
