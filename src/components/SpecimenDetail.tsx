import { Suspense } from "react";
import { PromptRecipeCard } from "@/components/PromptRecipeCard";
import { relatedSpecimens } from "@/data/catalog";
import { demoModules } from "@/demos/registry";
import { CATEGORY_LABELS, type TermEntry } from "@/types/fieldguide";

interface SpecimenDetailProps {
  entry: TermEntry;
  onSelect: (id: string) => void;
}

export function SpecimenDetail({ entry, onSelect }: SpecimenDetailProps) {
  const Demo = demoModules[entry.demo.module];
  const related = relatedSpecimens(entry);

  return (
    <article className="flex min-w-0 flex-col gap-5">
      <header className="flex flex-col gap-1.5">
        <p className="text-xs text-[var(--fg-muted)]">{CATEGORY_LABELS[entry.category]}</p>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--fg-text)]">{entry.name}</h2>
        <p className="max-w-prose text-sm leading-6 text-[var(--fg-secondary)]">{entry.meaning}</p>
      </header>

      <section className="flex flex-col gap-2">
        <h3 className="fg-label">Live explainer</h3>
        <div className="rounded-xl border border-[var(--fg-border)] bg-[var(--fg-canvas)] p-3.5">
          <Suspense fallback={<p className="p-6 text-sm text-[var(--fg-secondary)]">Loading specimen…</p>}>
            {Demo ? <Demo /> : <p>No demo registered for {entry.demo.module}.</p>}
          </Suspense>
        </div>
        <p className="font-mono text-[11px] text-[var(--fg-muted)]">
          Production renderer: {entry.demo.renderer}
          {entry.source ? ` · Source: ${entry.source.label}` : ""}
        </p>
      </section>

      <PromptRecipeCard recipe={entry.prompt} />

      <section className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="fg-label mb-2">Use when</h3>
          <ul className="flex flex-col gap-1.5 text-sm leading-6 text-[var(--fg-secondary)]">
            {entry.useWhen.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--fg-ok)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="fg-label mb-2">Avoid when</h3>
          <ul className="flex flex-col gap-1.5 text-sm leading-6 text-[var(--fg-secondary)]">
            {entry.avoidWhen.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--fg-bad)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h3 className="fg-label mb-2">Related terms</h3>
        <div className="flex flex-wrap gap-2">
          {related.map((item) => (
            <button
              key={item.id}
              type="button"
              className="rounded-lg border border-[var(--fg-border)] bg-[var(--fg-fill)] px-2.5 py-1 text-sm text-[var(--fg-text)] hover:bg-[var(--fg-fill-strong)]"
              onClick={() => onSelect(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </section>
    </article>
  );
}
