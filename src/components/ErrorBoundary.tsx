import { Component, type ReactNode } from "react";
import { StatusIcon } from "@/components/demo/Verdict";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

interface ErrorBoundaryProps {
  children: ReactNode;
  title: string;
  detail: string;
  // A new value clears the error and draws the children again.
  resetKey?: unknown;
  className?: string;
}

interface ErrorBoundaryState {
  error: Error | null;
  resetKey: unknown;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(thrown: unknown) {
    return { error: thrown instanceof Error ? thrown : new Error(String(thrown)) };
  }

  static getDerivedStateFromProps({ resetKey }: ErrorBoundaryProps, state: ErrorBoundaryState) {
    return Object.is(resetKey, state.resetKey) ? null : { error: null, resetKey };
  }

  render() {
    const { children, title, detail, className } = this.props;
    const { error } = this.state;
    if (!error) return children;
    return (
      <div role="alert" className={cn("flex flex-col items-start justify-center gap-3 p-6", className)}>
        <div className="flex flex-col gap-1.5">
          <p className="flex items-center gap-2 text-lg font-semibold text-[var(--fg-text)]">
            <StatusIcon ok={false} />
            {title}
          </p>
          <p className="max-w-prose text-sm leading-6 text-[var(--fg-secondary)]">{detail}</p>
        </div>
        <p className="max-w-full font-mono text-xs leading-5 break-words text-[var(--fg-secondary)]">
          {error.message}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => this.setState({ error: null })}>
            Try again
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
            Reload the page
          </Button>
        </div>
      </div>
    );
  }
}
