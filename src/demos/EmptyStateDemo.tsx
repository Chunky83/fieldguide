import { FolderClosed, ListFilter, Search } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { StatusIcon } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { emptyParts, emptyScreen, type EmptyCause } from "@/lib/emptyState";
import { cn } from "cn";
import "./EmptyStateDemo.css";

export default function EmptyStateDemo() {
  const { values } = useSandbox("empty-state");
  const { cause } = values;
  const state = emptyScreen(values);
  const [filled, setFilled] = useState(false);
  const [seen, setSeen] = useState(values);
  // A change of any setting shows the empty state again.
  if (seen !== values) {
    setSeen(values);
    setFilled(false);
  }
  const fill = useRef<HTMLButtonElement>(null);
  const restart = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="empty-window"
        data-filled={filled}
        className="overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)]"
      >
        <div className="flex min-h-12 flex-wrap items-center gap-2 border-b border-[var(--fg-border)] px-4 py-2">
          <p className="mr-auto text-sm font-semibold text-[var(--fg-text)]">Projects</p>
          <Toolbar cause={cause} filled={filled} />
        </div>
        <div className="flex min-h-64 flex-col px-4">
          {filled ? (
            <>
              <ul aria-label="Projects" className="empty-arrives divide-y divide-[var(--fg-border)]">
                {state.next?.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-1 py-3">
                    <FolderClosed aria-hidden className="size-5 shrink-0 text-[var(--fg-accent)]" />
                    <span className="mr-auto text-sm font-medium text-[var(--fg-text)]">{item.name}</span>
                    <span className="text-[13px] text-[var(--fg-secondary)]">{item.detail}</span>
                  </li>
                ))}
              </ul>
              <Button
                ref={restart}
                variant="outline"
                size="sm"
                className="my-3 self-center border-[var(--fg-edge)]"
                onClick={() => {
                  flushSync(() => setFilled(false));
                  fill.current?.focus();
                }}
              >
                Start over
              </Button>
            </>
          ) : (
            <div className="m-auto flex max-w-sm flex-col items-center py-6 text-center">
              {state.art && <Drawing cause={cause} />}
              <p className="text-base font-semibold text-balance text-[var(--fg-text)]">{state.headline}</p>
              {state.line && (
                <p className="mt-1.5 text-sm text-pretty text-[var(--fg-secondary)]">{state.line}</p>
              )}
              {state.next && (
                <Button
                  ref={fill}
                  size="lg"
                  className="mt-4 px-4"
                  onClick={() => {
                    flushSync(() => setFilled(true));
                    restart.current?.focus();
                  }}
                >
                  {state.next.button}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className={cn("@container", filled && "invisible order-last")}>
        <ul
          aria-label="The three parts of this empty state"
          className="grid gap-x-4 gap-y-2 @md:min-h-15 @md:grid-cols-3"
        >
          {emptyParts(values).map((part) => (
            <li key={part.id} data-testid={`empty-part-${part.id}`} data-ok={part.ok} className="flex gap-2">
              <StatusIcon ok={part.ok} className="mt-0.5" />
              <span className="fg-note">
                <span className="block font-semibold text-[var(--fg-text)]">
                  {part.name}
                  <span className="sr-only">{part.ok ? ": covered." : ": missing."}</span>
                </span>
                {part.note}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="fg-note" role="status">
        {filled
          ? "That is where the empty state led: a list with something in it. Press Start over to see it again."
          : cause === "All done"
            ? "Empty can be good news. “All done” never gets a button, whatever the switch says."
            : state.next
              ? `An empty screen is a place to help. Press “${state.next.button}” to see where it leads.`
              : "An empty screen is a place to help. This one leaves people with nothing to press."}
      </p>
    </div>
  );
}

// The strip above the list shows what led here: an unused search, a filtered one, or a finished to-do list.
function Toolbar({ cause, filled }: { cause: EmptyCause; filled: boolean }) {
  if (cause === "All done") {
    return (
      <p className="flex gap-1 text-[13px] tabular-nums">
        <span className="rounded-md bg-[var(--fg-well)] px-2.5 py-1 font-medium text-[var(--fg-text)]">
          Open tasks 0
        </span>
        <span className="px-2.5 py-1 text-[var(--fg-secondary)]">Done 12</span>
      </p>
    );
  }
  const searched = cause === "No results" && !filled;
  return (
    <>
      {searched && (
        <p className="flex items-center gap-1.5 rounded-md bg-[var(--fg-well)] px-2.5 py-1 text-[13px]">
          <ListFilter aria-hidden className="size-3.5 text-[var(--fg-accent)]" />
          <span className="text-[var(--fg-text)]">Active only</span>
        </p>
      )}
      <p className="flex w-36 items-center gap-2 rounded-md bg-[var(--fg-well)] px-2.5 py-1 text-[13px]">
        <Search aria-hidden className="size-3.5 text-[var(--fg-secondary)]" />
        <span className={searched ? "text-[var(--fg-text)]" : "text-[var(--fg-secondary)]"}>
          {searched ? "zebra" : "Search projects"}
        </span>
      </p>
    </>
  );
}

const DRAWINGS: Record<EmptyCause, ReactNode> = {
  "First use": (
    <>
      <path d="M22 68V22a4 4 0 0 1 4-4h20l8 9h36a4 4 0 0 1 4 4v37a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4Z" />
      <path d="M22 36h72" />
      <g className="text-[var(--fg-accent)]">
        <circle cx="94" cy="66" r="13" className="fill-[var(--fg-surface)]" />
        <path d="M94 60v12M88 66h12" />
      </g>
    </>
  ),
  "No results": (
    <>
      <path d="M20 22h44M20 36h26M20 50h20M20 64h30" strokeDasharray="5 6" />
      <g className="text-[var(--fg-accent)]">
        <circle cx="72" cy="40" r="22" className="fill-[var(--fg-surface)]" />
        <path d="M88 56l16 16M65 33l14 14M79 33L65 47" />
      </g>
    </>
  ),
  "All done": (
    <>
      <path d="M26 72h68M20 44h8M92 44h8M31 18l6 6M89 18l-6 6M60 6v8" />
      <g className="text-[var(--fg-accent)]">
        <circle cx="60" cy="44" r="21" />
        <path d="M50 44l7 7 13-14" />
      </g>
    </>
  ),
};

function Drawing({ cause }: { cause: EmptyCause }) {
  return (
    <svg
      data-testid="empty-art"
      aria-hidden
      viewBox="0 0 120 84"
      className="mb-3 h-20 w-28 text-[var(--fg-edge)]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DRAWINGS[cause]}
    </svg>
  );
}
