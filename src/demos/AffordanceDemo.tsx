import { GripVertical, Pencil, Save } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { cn } from "cn";

type Action = "click" | "drag" | "edit";

const TRACK = 120;

export default function AffordanceDemo() {
  const { values: cues } = useSandbox("affordance");
  const [found, setFound] = useState<readonly Action[]>([]);
  const [misses, setMisses] = useState(0);
  const [saves, setSaves] = useState(0);
  const [offset, setOffset] = useState(0);
  const [note, setNote] = useState("Buy oat milk");
  const count = Object.values(cues).filter(Boolean).length;

  function find(action: Action) {
    setFound((all) => (all.includes(action) ? all : [...all, action]));
  }

  const drag = useDrag({
    from: () => offset,
    move: (start, x) => {
      setOffset(Math.min(TRACK, Math.max(0, start + x)));
      if (x !== 0) find("drag");
    },
    step: 12,
  });

  const look = (cursor: string) =>
    cn(
      "inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 text-sm text-[var(--fg-text)] outline-none transition-[translate,box-shadow,background-color] duration-150",
      cues.border ? "border-[var(--fg-edge)]" : "border-transparent",
      cues.shadow && "bg-[var(--fg-pill)] shadow-md",
      cues.lift && "hover:-translate-y-0.5 hover:shadow-lg",
      cues.cursor ? cursor : "cursor-default",
      cues.focus && "focus-visible:ring-3 focus-visible:ring-ring/60",
    );

  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="affordance-card"
        onPointerDown={(event) => {
          if (!(event.target as Element).closest("button, input")) setMisses((total) => total + 1);
        }}
        className="flex min-h-72 cursor-default flex-col justify-center gap-5 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] px-5 py-7 select-none sm:px-8"
      >
        <Row aside={saves > 0 ? `Saved ${saves === 1 ? "once" : `${saves} times`}` : "Draft"}>
          <button
            type="button"
            data-testid="affordance-save"
            onClick={() => {
              setSaves((total) => total + 1);
              find("click");
            }}
            className={look("cursor-pointer")}
          >
            {cues.icon && <Save aria-hidden className="size-4 text-[var(--fg-secondary)]" />}
            Save list
          </button>
        </Row>
        <Row aside="Due on Friday">
          <button
            type="button"
            data-testid="affordance-chip"
            aria-label="Urgent tag. Drag it, or use the left and right arrow keys."
            {...drag}
            className={cn(look("cursor-grab active:cursor-grabbing"), "touch-none")}
            style={{ translate: `${offset}px` }}
          >
            {cues.icon && <GripVertical aria-hidden className="-ml-1 size-4 text-[var(--fg-secondary)]" />}
            Urgent
          </button>
        </Row>
        <Row aside="Edited today">
          <label className={cn(look("cursor-text"), "w-40 sm:w-44", cues.focus && "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/60")}>
            {cues.icon && <Pencil aria-hidden className="size-4 shrink-0 text-[var(--fg-secondary)]" />}
            <input
              data-testid="affordance-note"
              aria-label="Note"
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                find("edit");
              }}
              className={cn("w-full min-w-0 bg-transparent outline-none", cues.cursor ? "cursor-text" : "cursor-default")}
            />
          </label>
        </Row>
      </div>
      {found.length === 3 ? (
        <Verdict ok>
          You found all 3 actions, with {misses === 1 ? "1 click" : `${misses} clicks`} that did nothing. Press
          Reset, change the cues and try again.
        </Verdict>
      ) : (
        <p className="fg-note" role="status">
          You can use three of these six things. You have found {found.length} of 3, and{" "}
          {misses === 1 ? "1 click" : `${misses} clicks`} did nothing.
        </p>
      )}
      <p className="fg-note">
        {count === 0
          ? "With no cues, everything looks like plain text. All three actions still work. That is an affordance without a signifier."
          : cues.focus
            ? "The three actions never change. The cues only decide whether you can see them before you try."
            : "Without the focus ring, someone who uses the Tab key can’t see which thing they are on."}
      </p>
    </div>
  );
}

function Row({ aside, children }: { aside: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      {children}
      <span className="px-2 text-sm whitespace-nowrap text-[var(--fg-text)] sm:px-3.5">{aside}</span>
    </div>
  );
}
