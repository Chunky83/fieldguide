import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import { CopyButton } from "@/components/CopyButton";
import { Segments } from "@/components/ui/segmented-control";

const STAGES = {
  Vertex: { source: "vertexShader", job: "Runs for every corner of the shape and decides where it goes." },
  Fragment: { source: "fragmentShader", job: "Runs for every pixel and decides its color." },
} as const;

type Stage = keyof typeof STAGES;
type ShaderSource = Record<(typeof STAGES)[Stage]["source"], string>;

interface ShaderCodeProps {
  // The shaders that draw the demo right now, by the name of what they draw.
  parts: Record<string, ShaderSource>;
  first?: Stage;
}

export function ShaderCode({ parts, first = "Fragment" }: ShaderCodeProps) {
  const names = Object.keys(parts);
  const [name, setName] = useState(names[0]);
  const [stage, setStage] = useState<Stage>(first);
  const { source, job } = STAGES[stage];
  const code = parts[name][source].trim();

  return (
    <Collapsible>
      <CollapsibleTrigger className="-mx-1.5 inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-[0.8125rem] font-medium text-[var(--fg-text)] outline-none hover:text-[var(--fg-live)] focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:transition-transform data-open:[&_svg]:rotate-90">
        <ChevronRight aria-hidden className="size-4" />
        Shader code
      </CollapsibleTrigger>
      <CollapsiblePanel className="h-(--collapsible-panel-height) overflow-clip transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
        <div className="flex flex-col gap-2.5 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            {names.length > 1 && (
              <Segments
                aria-label="Part of the scene"
                options={names}
                value={name}
                onValueChange={(next) => next && setName(next)}
              />
            )}
            <Segments
              aria-label="Kind of shader"
              options={Object.keys(STAGES)}
              value={stage}
              onValueChange={(next) => next && setStage(next as Stage)}
            />
            <CopyButton label="Copy code" text={code} variant="outline" className="ml-auto" />
          </div>
          <p className="fg-note">{job}</p>
          <pre
            role="region"
            tabIndex={0}
            aria-label={`${stage} shader`}
            data-testid="shader-code"
            className="fg-scroll max-h-96 overflow-auto rounded-lg border border-[var(--fg-border)] bg-[var(--fg-surface)] p-3 font-mono text-xs leading-5 text-[var(--fg-text)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {code.split(/(\/\/.*)/).map((text, index) =>
              text.startsWith("//") ? (
                <span key={index} className="text-[var(--fg-secondary)] italic">
                  {text}
                </span>
              ) : (
                text
              ),
            )}
          </pre>
          <p className="fg-note">
            This is the code that draws the picture above. The controls feed its{" "}
            <code className="font-mono text-xs">uniform</code> values, and Three.js adds the position,
            the normal, the uv and the matrices.
          </p>
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
