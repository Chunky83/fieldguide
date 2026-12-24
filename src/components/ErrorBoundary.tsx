import { Component, type ReactNode } from "react";

export interface Failure {
  error: Error;
  // Draws the children again.
  retry: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: (failure: Failure) => ReactNode;
  // A new value clears the error and draws the children again.
  resetKey?: unknown;
}

interface ErrorBoundaryState {
  error: Error | null;
  resetKey: unknown;
}

// Imports nothing from the app. React mounts a class again whenever hot reload runs its file
// again, and one of these wraps every page.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(thrown: unknown) {
    return { error: thrown instanceof Error ? thrown : new Error(String(thrown)) };
  }

  static getDerivedStateFromProps({ resetKey }: ErrorBoundaryProps, state: ErrorBoundaryState) {
    return Object.is(resetKey, state.resetKey) ? null : { error: null, resetKey };
  }

  retry = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    return error ? this.props.fallback({ error, retry: this.retry }) : this.props.children;
  }
}
