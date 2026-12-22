import { Suspense } from "react";
import { PromptRecipeCard } from "@/components/PromptRecipeCard";
import { relatedSpecimens, specimenPlate } from "@/data/catalog";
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
      <header className="flex flex-col gap-2 border-b border-[var(--fg-rule)] pb-4">
        <p className="fg-plate">
          {specimenPlate(entry.id)} · {CATEGORY_LABELS[entry.category]} · {entry.demo.renderer}
        </p>
        <h1 className="fg-display text-4xl md:text-5xl">{entry.name}</h1>
        <p className="max-w-prose text-[15px] leading-6 text-[var(--fg-muted)]">{entry.meaning}</p>
        {entry.source ? (
          <p className="font-mono text-xs text-[var(--fg-faint)]">
            Source: {entry.source.label}
          </p>
        ) : null}
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="fg-plate">Live specimen</h2>
        <div className="border border-[var(--fg-rule-strong)] bg-[var(--fg-sheet)] p-3">
          <Suspense fallback={<p className="p-6 text-sm text-[var(--fg-muted)]">Loading specimen…</p>}>
            {Demo ? <Demo /> : <p>No demo registered for {entry.demo.module}.</p>}
          </Suspense>
        </div>
      </section>

      <PromptRecipeCard recipe={entry.prompt} />

      <section className="grid gap-4 md:grid-cols-2">
        <div>
          <h2 className="fg-plate mb-2">Use when</h2>
          <ul className="list-disc pl-5 text-sm leading-6">
            {entry.useWhen.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="fg-plate mb-2">Avoid when</h2>
          <ul className="list-disc pl-5 text-sm leading-6">
            {entry.avoidWhen.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="fg-plate mb-2">Related terms</h2>
        <div className="flex flex-wrap gap-2">
          {related.map((item) => (
            <button
              key={item.id}
              type="button"
              className="border border-[var(--fg-rule-strong)] px-2.5 py-1 text-sm hover:bg-[var(--fg-sheet)]"
              onClick={() => onSelect(item.id)}
            >
              {specimenPlate(item.id)} {item.name}
            </button>
          ))}
        </div>
      </section>
    </article>
  );
}
