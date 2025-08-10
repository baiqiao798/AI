/**
 * ErrorBoundary
 * -----------------------------------------
 * A simple React error boundary to prevent full app crash on render errors.
 * Shows a friendly fallback with a way back to Home.
 */

import React from 'react'

/**
 * ErrorBoundaryState
 * Internal state for error boundary.
 */
interface ErrorBoundaryState {
  hasError: boolean
  error?: Error | null
}

/**
 * ErrorBoundary
 * Class component to catch render errors.
 */
class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  /** Initialize state */
  state: ErrorBoundaryState = { hasError: false, error: null }

  /**
   * getDerivedStateFromError
   * Turn on fallback UI when error occurs.
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  /**
   * componentDidCatch
   * Optionally log error details.
   */
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    try {
      // Lightweight logging – replace with real reporter when backend is available.
      // eslint-disable-next-line no-console
      console.error('App render error:', error, info)
    } catch {
      // ignore
    }
  }

  /** Render fallback or children */
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[40vh] mx-auto max-w-2xl p-6 text-white">
          <div className="rounded-xl border border-white/10 bg-white/[.04] p-5">
            <h2 className="text-xl font-bold">Something went wrong</h2>
            <p className="mt-2 text-sm text-white/70">
              The page failed to render. You can try to go back to the home page or reload the page.
            </p>
            <div className="mt-4 flex gap-3">
              <a
                href="#/"
                className="inline-flex h-9 items-center rounded-full bg-emerald-500 px-4 text-sm font-semibold text-black hover:bg-emerald-400"
              >
                Back Home
              </a>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex h-9 items-center rounded-full border border-white/20 bg-transparent px-4 text-sm text-white/90 hover:bg-white/10"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
