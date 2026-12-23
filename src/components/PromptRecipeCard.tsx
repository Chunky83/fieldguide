import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PromptRecipe } from "@/types/fieldguide";

export function PromptRecipeCard({ recipe }: { recipe: PromptRecipe }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(recipe.fullPrompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 className="fg-label">How to prompt it</h3>
        <Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
          {copied ? "Copied" : "Copy prompt"}
        </Button>
      </div>
      <p className="font-mono text-xs text-[var(--fg-muted)]">{recipe.phrase}</p>
      <pre className="whitespace-pre-wrap rounded-xl border border-[var(--fg-border)] bg-[var(--fg-canvas)] p-3 font-mono text-xs leading-5 text-[var(--fg-text)]">
        {recipe.fullPrompt}
      </pre>
      {recipe.modelHints?.length ? (
        <ul className="list-disc pl-5 text-sm text-[var(--fg-secondary)]">
          {recipe.modelHints.map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
