import { Bookmark } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { Segments } from "@/components/ui/segmented-control";
import {
  contentShift,
  movementLabel,
  shiftCaption,
  SKELETON_LINES,
  tooQuick,
  type Effect,
} from "@/lib/skeleton";
import { cn } from "cn";
import "./SkeletonDemo.css";

interface Box {
  top: number;
  width: number;
  height: number;
}

// Where the two layouts put the button, and how far the content goes.
interface Measured {
  shift: number;
  skeleton: Box;
  content: Box;
}

export default function SkeletonDemo() {
  const { values, text } = useSandbox("skeleton-screen");
  const { effect, match, time, lines } = values;
  const reduced = useReducedMotion() ?? false;
  const [loaded, setLoaded] = useState(false);
  // Counts presses of "Load again", so that each one starts the wait over. 0 is no wait.
  const [run, setRun] = useState(0);
  const [measured, setMeasured] = useState<Measured | null>(null);
  const skeleton = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const rough = match === "Rough blocks";
  const shown = SKELETON_LINES.slice(0, lines);

  useEffect(() => {
    if (run === 0) return;
    const timer = setTimeout(() => {
      setLoaded(true);
      setRun(0);
    }, time * 1000);
    return () => clearTimeout(timer);
  }, [run, time]);

  useLayoutEffect(() => {
    setMeasured(measure(skeleton.current, content.current));
  }, [match, lines]);

  function show(next: boolean) {
    setRun(0);
    setLoaded(next);
  }

  // Dashed outline of where the button is in the other state.
  const ghost = measured && measured.shift > 0 ? measured[loaded ? "skeleton" : "content"] : null;

  return (
    <div className="flex flex-col gap-3">
      <div
        data-phase={loaded ? "loaded" : "loading"}
        className="flex flex-col items-center gap-3 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-4"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Segments
            aria-label="Card state"
            options={["Loading", "Loaded"]}
            value={loaded ? "Loaded" : "Loading"}
            onValueChange={(next) => show(next === "Loaded")}
            className="w-44"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLoaded(false);
              setRun((count) => count + 1);
            }}
          >
            Load again
          </Button>
        </div>

        <div className="flex w-full max-w-[20rem] flex-col gap-1.5">
          <div className="fg-note flex flex-wrap justify-between gap-x-3">
            <span>Loading takes {text.time}</span>
            <span>{movementLabel(effect, reduced)}</span>
          </div>
          <div
            data-testid="skeleton-card"
            aria-busy={!loaded}
            className="grid rounded-xl border border-[var(--fg-border-strong)] p-4 shadow-sm"
          >
            <div
              ref={skeleton}
              data-layer="skeleton"
              aria-hidden
              className={cn("relative col-start-1 row-start-1 min-w-0 self-start", loaded && "invisible")}
            >
              {rough ? <Rough effect={effect} /> : <Matched effect={effect} lines={shown} />}
            </div>
            <div
              ref={content}
              data-layer="content"
              aria-hidden={!loaded}
              inert={!loaded}
              className={cn("relative col-start-1 row-start-1 min-w-0 self-start", !loaded && "invisible")}
            >
              <Post lines={shown} />
            </div>
            {ghost && (
              <div
                aria-hidden
                className="pointer-events-none relative col-start-1 row-start-1 self-start rounded-lg border-2 border-dashed border-[var(--fg-amber)]"
                style={{ marginTop: ghost.top, height: ghost.height, width: ghost.width }}
              >
                <span className="absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded bg-[var(--fg-surface)] px-1 text-xs whitespace-nowrap text-[var(--fg-amber)]">
                  {loaded ? "gray bar was here" : "button lands here"}
                </span>
              </div>
            )}
          </div>
        </div>

        <p className="min-h-5 text-center text-sm font-medium text-[var(--fg-text)]">
          {measured && shiftCaption(measured.shift)}
        </p>
        <p className="sr-only" role="status">
          {loaded ? "The content has loaded." : "Loading the content."}
        </p>
      </div>
      <p className="fg-note">
        {tooQuick(time)
          ? `A ${text.time} wait is too short for a skeleton: the content is there before the gray shapes help. Show nothing instead.`
          : rough
            ? "These bars ignore the card’s layout, so the eye has to find everything again when the content arrives."
            : "Each gray shape holds the place of one real thing, so everything lands where its shape was."}
      </p>
    </div>
  );
}

function measure(skeleton: HTMLElement | null, content: HTMLElement | null): Measured | null {
  // A test page without layout has no heights to compare.
  if (!skeleton?.offsetHeight || !content?.offsetHeight) return null;
  const find = (layer: HTMLElement, part: string): Box => {
    const node = layer.querySelector<HTMLElement>(`[data-part=${part}]`);
    return { top: node?.offsetTop ?? 0, width: node?.offsetWidth ?? 0, height: node?.offsetHeight ?? 0 };
  };
  const bar = find(skeleton, "button");
  const button = find(content, "button");
  return {
    shift: contentShift(
      { picture: find(skeleton, "picture").top, button: bar.top },
      { picture: find(content, "picture").top, button: button.top },
    ),
    skeleton: bar,
    content: button,
  };
}

function Bone({ effect, className, children }: { effect: Effect; className?: string; children?: ReactNode }) {
  return (
    <span data-effect={effect} className={cn("skeleton-bone", className)}>
      {children}
    </span>
  );
}

function Matched({ effect, lines }: { effect: Effect; lines: readonly string[] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-10 items-center gap-3">
        <Bone effect={effect} className="size-10 shrink-0 rounded-full" />
        <div className="min-w-0">
          <div className="flex h-5 items-center">
            <Bone effect={effect} className="h-3 text-sm leading-3 font-semibold">
              Maya Ortiz
            </Bone>
          </div>
          <div className="flex h-5 items-center">
            <Bone effect={effect} className="h-2.5 text-xs leading-2.5">
              2 hours ago
            </Bone>
          </div>
        </div>
      </div>
      <div>
        {lines.map((line) => (
          <div key={line} className="flex h-5 min-w-0 items-center">
            <Bone effect={effect} className="h-3 max-w-full text-sm leading-3">
              {line}
            </Bone>
          </div>
        ))}
      </div>
      <div data-part="picture">
        <Bone effect={effect} className="h-28 rounded-lg" />
      </div>
      <div data-part="button" className="w-fit">
        <Bone
          effect={effect}
          className="h-8 rounded-lg border border-transparent pr-2.5 pl-8 text-sm leading-8 font-medium"
        >
          Save post
        </Bone>
      </div>
    </div>
  );
}

function Rough({ effect }: { effect: Effect }) {
  return (
    <div className="flex flex-col gap-3">
      <Bone effect={effect} className="h-4" />
      <div data-part="picture">
        <Bone effect={effect} className="h-24" />
      </div>
      <div data-part="button" className="w-2/5">
        <Bone effect={effect} className="h-4" />
      </div>
    </div>
  );
}

function Post({ lines }: { lines: readonly string[] }) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-10 items-center gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#0f766e] text-sm font-semibold text-white"
        >
          MO
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm leading-5 font-semibold text-[var(--fg-text)]">Maya Ortiz</p>
          <p className="truncate text-xs leading-5 text-[var(--fg-secondary)]">2 hours ago</p>
        </div>
      </div>
      <div>
        {lines.map((line) => (
          <p key={line} className="truncate text-sm leading-5 text-[var(--fg-text)]">
            {line}
          </p>
        ))}
      </div>
      <div data-part="picture">
        <Ridge />
      </div>
      <div data-part="button" className="w-fit">
        <Button
          variant="outline"
          aria-pressed={saved}
          onClick={() => setSaved((was) => !was)}
          // Anything wider would also ease the hiding of the button while the card loads.
          className="transition-colors"
        >
          <Bookmark aria-hidden className={cn(saved && "fill-current")} />
          Save post
        </Button>
      </div>
    </div>
  );
}

function Ridge() {
  return (
    <svg
      viewBox="0 0 288 112"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A mountain ridge under a low sun"
      className="block h-28 w-full rounded-lg"
    >
      <rect width="288" height="112" fill="#bfe0f5" />
      <circle cx="216" cy="34" r="16" fill="#fbbf24" />
      <path d="M0 80 62 36l40 30 46-42 70 58 34-20 36 24v26H0Z" fill="#5b8a8f" />
      <path d="M0 98 48 70l52 26 62-34 58 36 68-22v36H0Z" fill="#1f5c55" />
    </svg>
  );
}
