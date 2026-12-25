import { RotateCcw, Shuffle } from "lucide-react";
import { Suspense, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ErrorNotice } from "@/components/ErrorNotice";
import { PromptRecipeCard } from "@/components/PromptRecipeCard";
import { SourceList } from "@/components/SourceList";
import { StatusIcon } from "@/components/demo/Verdict";
import { SandboxPanel } from "@/components/sandbox/SandboxPanel";
import { SandboxProvider } from "@/components/sandbox/SandboxProvider";
import { useSandboxState } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { relatedSpecimens } from "@/data/catalog";
import { DemoLoadError, demoFor, nextAttempt } from "@/demos/registry";
import { CATEGORY_LABELS, type DemoRendererKind, type TermEntry } from "@/types/fieldguide";
import { cn } from "cn";

const DRAWN_WITH: Record<DemoRendererKind, string> = {
  "css-svg": "HTML, CSS and SVG",
  "canvas-2d": "a 2D canvas",
  "glsl-shader": "a GLSL shader",
  "r3f-3d": "Three.js",
};

const either = new Intl.ListFormat("en-GB", { type: "disjunction" });

const CRASHED = {
  title: "This demo stopped working",
  detail: "It ran into an error, so the picture can’t be drawn. The controls and the prompt still work together.",
};

const NOT_LOADED = {
  title: "This demo didn’t load",
  detail: "Its code could not be loaded. Check your connection and try again. If it still fails, reload the page.",
};

interface SpecimenDetailProps {
  entry: TermEntry;
  onNavigate: () => void;
}

export function SpecimenDetail({ entry, onNavigate }: SpecimenDetailProps) {
  return (
    <article className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--fg-text)]">{entry.name}</h2>
          <p className="fg-note">
            {CATEGORY_LABELS[entry.category]}
            {entry.aliases.length > 0 && `, also called ${either.format(entry.aliases)}`}
          </p>
        </div>
        <p className="max-w-prose text-[0.9375rem] leading-6 text-pretty text-[var(--fg-text)]">
          {entry.meaning}
        </p>
      </header>

      <SandboxProvider key={entry.id} id={entry.id}>
        <Workbench entry={entry} />
      </SandboxProvider>

      <section className="grid gap-6 md:grid-cols-2">
        <Advice title="Use when" items={entry.useWhen} ok />
        <Advice title="Avoid when" items={entry.avoidWhen} ok={false} />
      </section>

      <section>
        <h3 className="fg-label mb-2">Related terms</h3>
        <ul className="flex flex-wrap gap-2">
          {relatedSpecimens(entry).map((item) => (
            <li key={item.id}>
              <Link
                to={`/t/${item.id}`}
                onClick={onNavigate}
                className="inline-flex min-h-8 items-center rounded-lg border border-[var(--fg-border-strong)] px-3 text-sm text-[var(--fg-text)] transition-colors outline-none hover:border-[var(--fg-accent)] focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <SourceList sources={entry.sources} />

      <p className="fg-note">This demo is drawn with {DRAWN_WITH[entry.demo.renderer]}.</p>
    </article>
  );
}

function Workbench({ entry }: { entry: TermEntry }) {
  const { definition, shuffle, reset, resets } = useSandboxState();
  const stage = useRef<HTMLDivElement>(null);
  // A new page, a retry and a reset are each a new attempt to show the demo.
  const [attempt, setAttempt] = useState(nextAttempt);
  const Demo = demoFor(entry.demo.module, `${attempt}.${resets}`);
  const { renderer } = entry.demo;
  const { wide } = definition;
  // A new key also clears what a demo keeps for itself. WebGL demos reset their camera instead,
  // because a remount would throw the graphics context away.
  const demoKey = renderer === "css-svg" || renderer === "canvas-2d" ? resets : 0;

  return (
    <section
      aria-labelledby="workbench-heading"
      className="overflow-clip rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] print:overflow-visible"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--fg-border)] px-4 py-2.5">
        <div className="mr-auto flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h3 id="workbench-heading" className="fg-label">
            Try it
          </h3>
          <p className="fg-note">The controls change the demo, and the prompt follows.</p>
        </div>
        <Button variant="outline" size="sm" onClick={shuffle}>
          <Shuffle aria-hidden />
          Shuffle
        </Button>
        <Button variant="outline" size="sm" onClick={reset}>
          <RotateCcw aria-hidden />
          Reset
        </Button>
      </div>
      <div className="grid md:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div className={cn("contents", !wide && "md:flex md:min-w-0 md:flex-col")}>
          <div
            ref={stage}
            data-testid="stage"
            tabIndex={-1}
            className={cn(
              "order-1 min-w-0 bg-[var(--fg-subtle)] p-3 outline-none sm:p-4",
              // A caption keeps its words in place while a slider changes the number in it.
              "[&_.fg-note]:tabular-nums",
              wide && "md:col-span-2",
            )}
          >
            <ErrorBoundary
              resetKey={resets}
              fallback={({ error, retry }) => (
                <ErrorNotice
                  {...(error instanceof DemoLoadError ? NOT_LOADED : CRASHED)}
                  error={error}
                  home={stage}
                  onRetry={() => {
                    setAttempt(nextAttempt());
                    retry();
                  }}
                  className="min-h-80"
                />
              )}
            >
              <Suspense
                fallback={
                  <p className="flex min-h-80 items-center justify-center text-sm text-[var(--fg-secondary)]">
                    Loading the demo…
                  </p>
                }
              >
                <Demo key={demoKey} />
              </Suspense>
            </ErrorBoundary>
          </div>
          {/* Next to a taller panel the spare room goes here, so the prompt stays right under the picture. */}
          <div
            className={cn(
              "order-3 min-w-0 flex-1 border-t border-[var(--fg-border)] bg-[var(--fg-surface)] p-4",
              wide && "md:order-2",
            )}
          >
            <PromptRecipeCard recipe={entry.prompt} />
          </div>
        </div>
        <div
          data-testid="panel"
          className={cn(
            "order-2 min-w-0 border-t border-[var(--fg-border)] p-4 md:border-l",
            wide ? "md:order-3" : "md:border-t-0",
          )}
        >
          <SandboxPanel />
        </div>
      </div>
    </section>
  );
}

function Advice({ title, items, ok }: { title: string; items: string[]; ok: boolean }) {
  return (
    <div>
      <h3 className="fg-label mb-2">{title}</h3>
      <ul className="flex flex-col gap-1.5 text-sm leading-6 text-[var(--fg-secondary)]">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <StatusIcon ok={ok} className="mt-1" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
