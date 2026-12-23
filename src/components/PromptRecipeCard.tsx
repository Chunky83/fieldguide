import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { useSandboxState } from "@/components/sandbox/SandboxProvider";
import { Button } from "@/components/ui/button";
import { promptText, renderPrompt } from "@/lib/params";
import type { PromptRecipe } from "@/types/fieldguide";

const COPY_STATES = {
  idle: { icon: Copy, label: "Copy prompt" },
  copied: { icon: Check, label: "Copied" },
  failed: { icon: TriangleAlert, label: "Copy failed" },
};

export function PromptRecipeCard({ recipe }: { recipe: PromptRecipe }) {
  const { definition, values } = useSandboxState();
  const segments = renderPrompt(definition, values);
  const [status, setStatus] = useState<keyof typeof COPY_STATES>("idle");
  const { icon: Icon, label } = COPY_STATES[status];

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(promptText(segments));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section aria-labelledby="prompt-heading" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <h3 id="prompt-heading" className="fg-label">
          How to prompt it
        </h3>
        <Button size="sm" onClick={copy}>
          <Icon aria-hidden />
          {label}
        </Button>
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
