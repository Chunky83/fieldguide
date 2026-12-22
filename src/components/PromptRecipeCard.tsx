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
    <section className="flex flex-col gap-2 border-t border-[var(--fg-rule)] pt-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="fg-plate">Prompt recipe</h2>
        <Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
          {copied ? "Copied" : "Copy prompt"}
        </Button>
      </div>
      <p className="font-mono text-xs text-[var(--fg-muted)]">{recipe.phrase}</p>
      <pre className="whitespace-pre-wrap border border-[var(--fg-rule)] bg-[var(--fg-sheet)] p-3 font-mono text-xs leading-5">
        {recipe.fullPrompt}
      </pre>
      {recipe.modelHints?.length ? (
        <ul className="list-disc pl-5 text-sm text-[var(--fg-muted)]">
          {recipe.modelHints.map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
