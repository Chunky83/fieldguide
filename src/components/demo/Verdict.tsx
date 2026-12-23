import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "cn";

export function StatusIcon({ ok, className }: { ok: boolean; className?: string }) {
  const Icon = ok ? Check : X;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px]",
        ok
          ? "bg-[var(--fg-ok-bg)] text-[var(--fg-ok)]"
          : "bg-[var(--fg-bad-bg)] text-[var(--fg-bad)]",
        className,
      )}
    >
      <Icon className="size-3" strokeWidth={3} />
    </span>
  );
}

export function Verdict({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <p data-testid="verdict" data-ok={ok} className="fg-note flex items-start gap-2">
      <StatusIcon ok={ok} className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}
