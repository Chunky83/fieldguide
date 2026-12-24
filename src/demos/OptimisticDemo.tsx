import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Check, CircleAlert, CloudUpload, Ellipsis, LoaderCircle, X } from "lucide-react";
import { Fragment, useEffect, useReducer, useRef } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import {
  chartPercent,
  inFlight,
  isBusy,
  milliseconds,
  narrate,
  reduce,
  retryTarget,
  shown,
  START,
  type Item,
  type SideName,
} from "@/lib/optimistic";
import { cn } from "cn";
import "./OptimisticDemo.css";

const NAMES: Record<SideName, { title: string; rule: string }> = {
  waiting: { title: "Waits for the server", rule: "Changes when the server says so." },
  optimistic: { title: "Optimistic", rule: "Changes when you press." },
};
const SIDES: readonly SideName[] = ["waiting", "optimistic"];

const BOX = [
  "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border",
  "border-[var(--fg-control)] bg-[var(--fg-surface)] outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
  "data-checked:border-[var(--fg-accent-fill)] data-checked:bg-[var(--fg-accent-fill)]",
  "data-checked:text-[var(--fg-on-accent)]",
];
const BUSY_BOX = "cursor-progress border-[var(--fg-control)]! bg-[var(--fg-surface)]! text-[var(--fg-text)]!";

export default function OptimisticDemo() {
  const { delay, fails, pending } = useSandbox("optimistic-ui").values;
  const [todo, dispatch] = useReducer(reduce, START);
  const requests = useRef(0);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach((timer) => window.clearTimeout(timer));
      running.clear();
    };
  }, []);

  function press(itemId: string, target: boolean) {
    const id = ++requests.current;
    dispatch({ type: "press", itemId, request: { id, target, delay, fails } });
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      dispatch({ type: "answer", request: id });
    }, delay * 1000);
    timers.current.add(timer);
  }

  // A press on its way keeps the chart it was made with. At rest the chart shows the settings.
  const flying = inFlight(todo);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {SIDES.map((side) => (
            <List key={side} side={side} items={todo.items} mark={pending} press={press} />
          ))}
        </div>
        <Timeline
          delay={flying?.delay ?? delay}
          fails={flying?.fails ?? fails}
          mark={pending}
          flying={flying?.id ?? null}
        />
      </div>
      <p role="status" className="fg-note">
        {narrate(todo)}
      </p>
      <Verdict ok={pending}>
        {pending
          ? fails
            ? "An honest failure: the change goes back, the reason sits beside the item, and Try again is one press."
            : "The server is no faster. You just stop waiting for it, and the mark says what is not saved yet."
          : fails
            ? "The change looks saved, then snaps back. Without a mark, nothing warned you that it could."
            : "Nothing marks what is unsaved, so the change looks final before the server has agreed to it."}
      </Verdict>
    </div>
  );
}

interface ListProps {
  side: SideName;
  items: readonly Item[];
  mark: boolean;
  press: (itemId: string, target: boolean) => void;
}

function List({ side, items, mark, press }: ListProps) {
  const boxes = useRef(new Map<string, HTMLElement>());
  const { title, rule } = NAMES[side];

  return (
    <section
      aria-label={title}
      data-testid={`optimistic-${side}`}
      className="min-w-0 rounded-lg border border-[var(--fg-border-strong)] bg-[var(--fg-subtle)] p-2.5 pb-2"
    >
      <h4 className="fg-label">{title}</h4>
      <p className="fg-note">{rule}</p>
      <ul className="mt-1.5 flex flex-col gap-2">
        {items.map((item) => {
          const busy = side === "waiting" && isBusy(item);
          const unsaved = side === "optimistic" && isBusy(item) && mark;
          const refused = retryTarget(item);
          const note = `optimistic-${side}-${item.id}`;
          return (
            <li key={item.id}>
              <label className="flex min-h-6 cursor-pointer items-center gap-2 text-sm text-[var(--fg-text)]">
                <Checkbox
                  ref={(node: HTMLElement | null) => {
                    if (node) boxes.current.set(item.id, node);
                    else boxes.current.delete(item.id);
                  }}
                  checked={shown(side, item)}
                  readOnly={busy}
                  aria-busy={busy || undefined}
                  aria-describedby={note}
                  onCheckedChange={(next, details) => {
                    // This box only moves when the server answers, so the press is turned down here.
                    if (side === "waiting") details.cancel();
                    press(item.id, next === true);
                  }}
                  className={cn(BOX, busy && BUSY_BOX)}
                >
                  {busy ? (
                    <>
                      <LoaderCircle aria-hidden className="size-3.5 animate-spin motion-reduce:hidden" />
                      <Ellipsis aria-hidden className="hidden size-3.5 motion-reduce:block" />
                    </>
                  ) : (
                    <CheckboxIndicator>
                      <Check aria-hidden className="size-3.5" strokeWidth={3} />
                    </CheckboxIndicator>
                  )}
                </Checkbox>
                <span className="min-w-0">{item.label}</span>
              </label>
              <div id={note} className="flex min-h-6 flex-wrap items-center gap-x-2 pl-7 text-xs leading-4">
                {busy && <span className="text-[var(--fg-secondary)]">Saving…</span>}
                {unsaved && (
                  <span className="inline-flex items-center gap-1 text-[var(--fg-amber)]">
                    <CloudUpload aria-hidden className="size-3.5" />
                    Not saved yet
                  </span>
                )}
                {refused !== null && (
                  <>
                    <span className="inline-flex items-center gap-1 text-[var(--fg-bad)]">
                      <CircleAlert aria-hidden className="size-3.5 shrink-0" />
                      Not saved: server error
                    </span>
                    <Button
                      variant="outline"
                      size="xs"
                      aria-label={`Try again: ${item.label}`}
                      className="border-[var(--fg-edge)]"
                      onClick={() => {
                        press(item.id, refused);
                        // This button goes away, so the keyboard moves to its item.
                        boxes.current.get(item.id)?.focus({ preventScroll: true });
                      }}
                    >
                      Try again
                    </Button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type Look = "before" | "after" | "unsaved";

interface TimelineProps {
  delay: number;
  fails: boolean;
  mark: boolean;
  // The press that is still on its way.
  flying: number | null;
}

function Timeline({ delay, fails, mark, flying }: TimelineProps) {
  const answer = chartPercent(delay);
  const late = milliseconds(delay);
  const shownAt = (at: number) => ({ id: "shown", at });
  const atOnce = `You saw it after ${milliseconds(0)}`;
  const lanes: { name: string; first: Look; then: Look; said: string; changes: { id: string; at: number }[] }[] = [
    {
      name: "Waits",
      first: "before",
      then: fails ? "before" : "after",
      said: fails ? `You saw the error after ${late}.` : `You saw it after ${late}.`,
      changes: [shownAt(answer)],
    },
    {
      name: "Optimistic",
      first: mark ? "unsaved" : "after",
      then: fails ? "before" : "after",
      said: fails ? `${atOnce}, undone after ${late}.` : `${atOnce}.`,
      changes: fails ? [shownAt(0), { id: "undone", at: answer }] : [shownAt(0)],
    },
  ];
  const keys: { look: Look; text: string }[] = [
    { look: "before", text: "before" },
    { look: "after", text: "changed" },
    ...(mark ? [{ look: "unsaved" as const, text: "unsaved" }] : []),
  ];
  const Answer = fails ? X : Check;

  return (
    <figure className="optimistic-chart flex flex-col gap-2 border-t border-[var(--fg-border)] pt-2.5">
      <figcaption className="fg-note flex flex-wrap items-center justify-between gap-x-4">
        <span className="font-semibold text-[var(--fg-text)]">One press, to scale</span>
        <span className="flex flex-wrap items-center gap-x-3">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-3 rounded-full border-[3px] border-[var(--fg-text)]" />
            screen changes
          </span>
          {keys.map(({ look, text }) => (
            <span key={look} className="inline-flex items-center gap-1.5">
              <span aria-hidden data-look={look} className="h-2 w-4 rounded-sm" />
              {text}
            </span>
          ))}
        </span>
      </figcaption>
      <div
        className={cn(
          "grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-2",
          "text-xs leading-4 text-[var(--fg-secondary)] tabular-nums",
        )}
      >
        <span />
        <div className="relative h-5">
          <span
            className={cn(
              "absolute inline-flex items-center gap-1 font-medium whitespace-nowrap",
              fails ? "text-[var(--fg-bad)]" : "text-[var(--fg-ok)]",
              answer > 35 && "-translate-x-full",
            )}
            style={{ left: `${answer}%` }}
          >
            <Answer aria-hidden className="size-3.5" strokeWidth={3} />
            Server says {fails ? "no" : "yes"} at {delay.toFixed(1)} s
          </span>
        </div>

        {lanes.map((lane) => (
          <Fragment key={lane.name}>
            <span className="pt-0.5 font-medium text-[var(--fg-text)]">{lane.name}</span>
            <div>
              <div className="relative h-5">
                <span
                  data-look={lane.first}
                  className="absolute inset-y-1 left-0 rounded-l-sm"
                  style={{ width: `${answer}%` }}
                />
                <span
                  data-look={lane.then}
                  className="absolute inset-y-1 right-0 rounded-r-sm"
                  style={{ left: `${answer}%` }}
                />
                <span
                  aria-hidden
                  className="absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--fg-text)]"
                  style={{ left: `${answer}%` }}
                />
                {flying !== null && (
                  <span
                    key={flying}
                    aria-hidden
                    className="optimistic-sweep absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[var(--fg-amber)]"
                    style={{ left: `${answer}%`, animationDuration: `${delay}s` }}
                  />
                )}
                {lane.changes.map(({ id, at }) => (
                  <span
                    key={id}
                    aria-hidden
                    className={cn(
                      "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full",
                      "border-[3px] border-[var(--fg-text)] bg-[var(--fg-surface)]",
                    )}
                    // Kept inside the chart when the change is at the very press.
                    style={{ left: `max(0.375rem, ${at}%)` }}
                  />
                ))}
              </div>
              <p className="pb-1">{lane.said}</p>
            </div>
          </Fragment>
        ))}

        <span />
        <div className="relative h-4 border-t border-[var(--fg-border-strong)]">
          {[0, 1, 2, 3].map((second) => (
            <span
              key={second}
              className={cn("absolute top-0.5 whitespace-nowrap", second > 0 && "-translate-x-1/2")}
              style={{ left: `${chartPercent(second)}%` }}
            >
              {second === 0 ? "press" : `${second} s`}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
