import { CopyButton } from "@/components/CopyButton";
import { useSandboxState } from "@/components/sandbox/SandboxProvider";
import { promptText, renderPrompt } from "@/lib/params";
import type { PromptRecipe } from "@/types/fieldguide";

export function PromptRecipeCard({ recipe }: { recipe: PromptRecipe }) {
  const { definition, values } = useSandboxState();
  const segments = renderPrompt(definition, values);

  return (
    <section aria-labelledby="prompt-heading" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <h3 id="prompt-heading" className="fg-label">
          How to prompt it
        </h3>
        <CopyButton label="Copy prompt" text={promptText(segments)} />
      </div>
      <pre data-testid="prompt" className="font-mono text-[0.8125rem] leading-6 whitespace-pre-wrap text-[var(--fg-text)]">
        {segments.map((segment, index) =>
          segment.live ? (
            <mark key={`${index} ${segment.text}`} className="fg-live">
              {segment.text}
            </mark>
          ) : (
            segment.text
          ),
        )}
      </pre>
      <p className="fg-note">
        Highlighted parts follow the controls. In a hurry, just say{" "}
        <strong className="font-medium text-[var(--fg-text)]">“{recipe.phrase}”</strong>.
      </p>
      {recipe.modelHints?.map((hint) => (
        <p key={hint} className="fg-note">
          {hint}
        </p>
      ))}
    </section>
  );
}
