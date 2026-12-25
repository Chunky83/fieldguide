import { ArrowLeft, ArrowRight, Check, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import {
  countClicks,
  follow,
  goBack,
  isFound,
  judge,
  markWords,
  SECTIONS,
  SHORTEST,
  START,
  tellTrail,
  type Click,
  type Goal,
  type Naming,
  type Place,
  type Trail,
} from "@/lib/scent";
import { cn } from "cn";
import "./ScentDemo.css";

const NAMINGS: readonly Naming[] = ["Clear", "Vague", "Clever"];

export default function ScentDemo() {
  const { values, set } = useSandbox("information-scent");
  const { goal, naming, lines, marks } = values;
  const run = (of: Naming) => [goal, of, lines].join();
  const [trail, setTrail] = useState(START);
  const [results, setResults] = useState<Record<string, readonly Click[]>>({});
  const [seen, setSeen] = useState(run(naming));
  // Other names, another goal: that is a new visitor at the front door.
  if (seen !== run(naming)) {
    setSeen(run(naming));
    setTrail(START);
  }

  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  // The link that had the focus is gone with its page.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    moved.current = false;
  }, [trail]);

  function rename(next: Naming) {
    moved.current = true;
    set({ naming: next });
  }

  function go(next: Trail) {
    moved.current = true;
    setTrail(next);
    if (isFound(next, goal)) setResults({ ...results, [run(naming)]: next.clicks });
  }

  const section = SECTIONS.find(({ id }) => id === trail.section);
  const page = section?.pages.find(({ id }) => id === trail.page);
  const places: readonly Place[] = section?.pages ?? SECTIONS;
  const found = isFound(trail, goal);
  const next = NAMINGS[(NAMINGS.indexOf(naming) + 1) % NAMINGS.length];
  const verdict = judge(values);

  return (
    <div className="@container flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-sm">
        <p className="text-[var(--fg-text)]">
          You came here for one thing: <strong className="font-semibold">{goal.toLowerCase()}</strong>
        </p>
        <p role="status" className={cn("tabular-nums", found ? "text-[var(--fg-ok)]" : "text-[var(--fg-secondary)]")}>
          {tellTrail(trail, goal)}
        </p>
      </div>

      <article
        aria-label="Help pages of a shoe shop"
        data-testid="scent-site"
        className="overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)]"
      >
        <header className="flex h-12 items-center gap-3 border-b border-[var(--fg-border)] px-4 text-sm">
          <p className="font-semibold tracking-tight text-[var(--fg-text)]">Tumble &amp; Lace</p>
          <p className="min-w-0 truncate text-[var(--fg-secondary)]">
            <span className={cn(section && "hidden @[28rem]:inline")}>Help{section && " / "}</span>
            {section?.names[naming]}
          </p>
          {section && !found && (
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => go(goBack(trail))}>
              <ArrowLeft aria-hidden />
              Back
            </Button>
          )}
        </header>
        <div className={cn("flex flex-col px-4 pt-3 pb-2", lines ? "min-h-96 @[28rem]:min-h-84" : "min-h-66")}>
          <h4
            ref={heading}
            tabIndex={-1}
            className="mb-1 text-lg font-semibold tracking-tight text-[var(--fg-text)] outline-none"
          >
            {(page ?? section)?.names[naming] ?? "How can we help?"}
          </h4>
          {page ? (
            <div className="flex max-w-[52ch] flex-col items-start gap-3 pt-1 text-sm text-[var(--fg-text)]">
              <p>{page.text}</p>
              {found ? (
                <>
                  <p className="flex items-center gap-1.5 font-medium text-[var(--fg-ok)]">
                    <Check aria-hidden className="size-4" />
                    This is what you came for.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => rename(next)}>Now with {next.toLowerCase()} names</Button>
                    <Button variant="outline" onClick={() => go(START)}>
                      Start again
                    </Button>
                  </div>
                </>
              ) : (
                <p className="text-[var(--fg-secondary)]">Not what you came for.</p>
              )}
            </div>
          ) : (
            <ul>
              {places.map((place) => (
                <li key={place.id} className="border-t border-[var(--fg-border)] first:border-t-0">
                  <button
                    type="button"
                    className={cn(
                      "group -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-md px-2 text-left text-sm",
                      "outline-none hover:bg-[var(--fg-fill)] focus-visible:ring-3 focus-visible:ring-ring/60",
                      lines ? "min-h-14 py-2" : "h-10",
                    )}
                    onClick={() => go(follow(trail, place.id, goal))}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-[var(--fg-accent)] group-hover:underline">
                        <Words text={place.names[naming]} goal={marks ? goal : null} />
                      </span>
                      {lines && (
                        <span className="block text-[0.8125rem] leading-4.5 text-[var(--fg-secondary)]">
                          <Words text={place.line} goal={marks ? goal : null} />
                        </span>
                      )}
                    </span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-[var(--fg-secondary)]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>

      <Clicks
        rows={NAMINGS.map((of) => {
          const current = of === naming;
          const clicks = current && trail.clicks.length > 0 ? trail.clicks : results[run(of)];
          return { naming: of, current, clicks, done: clicks === results[run(of)] };
        })}
      />
      <Verdict ok={verdict.ok}>{verdict.text}</Verdict>
    </div>
  );
}

function Words({ text, goal }: { text: string; goal: Goal | null }) {
  if (!goal) return text;
  return markWords(text, goal).map(({ text: part, helps }, i) =>
    helps ? (
      <mark key={i} className="rounded-[3px] bg-[var(--fg-live-bg)] px-0.5 text-[var(--fg-live)]">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

interface Row {
  naming: Naming;
  current: boolean;
  clicks: readonly Click[] | undefined;
  done: boolean;
}

const KINDS: readonly { kind: Click; text: string }[] = [
  { kind: "right", text: "right link" },
  { kind: "wrong", text: "wrong link" },
  { kind: "back", text: "back" },
];

function Clicks({ rows }: { rows: readonly Row[] }) {
  return (
    <figure
      data-testid="scent-clicks"
      className="scent-clicks flex flex-col gap-2 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3"
    >
      <figcaption className="fg-note flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="font-semibold text-[var(--fg-text)]">Clicks to the right page, {SHORTEST} at best</span>
        <span className="flex flex-wrap items-center gap-x-3">
          {KINDS.map(({ kind, text }) => (
            <span key={kind} className="inline-flex items-center gap-1.5">
              <Block kind={kind} />
              {text}
            </span>
          ))}
        </span>
      </figcaption>
      <dl className="flex flex-col gap-1.5 text-xs text-[var(--fg-secondary)]">
        {rows.map(({ naming, current, clicks, done }) => (
          <div key={naming} className="flex min-h-5 items-center gap-3">
            <dt className={cn("w-20 shrink-0", current && "font-semibold text-[var(--fg-text)]")}>{naming} names</dt>
            <dd className="flex min-w-0 flex-1 items-center gap-2 tabular-nums">
              {clicks ? (
                <>
                  <span aria-hidden className="flex min-w-0 flex-wrap gap-1">
                    {clicks.map((kind, i) => (
                      <Block key={i} kind={kind} />
                    ))}
                  </span>
                  <span className="shrink-0">{done ? countClicks(clicks.length) : `${countClicks(clicks.length)} so far`}</span>
                </>
              ) : (
                <span>Not tried yet</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

function Block({ kind }: { kind: Click }) {
  const Icon = kind === "back" ? ArrowLeft : ArrowRight;
  return (
    <span aria-hidden data-click={kind} className="flex h-4 w-5 shrink-0 items-center justify-center rounded-[3px]">
      <Icon className="size-3" />
    </span>
  );
}
