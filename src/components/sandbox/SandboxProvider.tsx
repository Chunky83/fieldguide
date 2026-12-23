import { useCallback, useMemo, useState, type ReactNode } from "react";
import { SandboxContext, type SandboxState } from "@/components/sandbox/useSandbox";
import { sandboxes, type SandboxId } from "@/data/sandboxes";
import {
  formatValues,
  initialValues,
  shuffleValues,
  snap,
  type Params,
  type Sandbox,
  type ValuesOf,
} from "@/lib/params";

export function SandboxProvider({ id, children }: { id: SandboxId; children: ReactNode }) {
  const definition = sandboxes[id] as unknown as Sandbox;
  const [values, setValues] = useState(() => initialValues(definition.params));
  const [resets, setResets] = useState(0);

  const set = useCallback(
    (next: Partial<ValuesOf<Params>>) => {
      const snapped = Object.entries(next).map(([key, value]) => [
        key,
        snap(definition.params[key], value),
      ]);
      setValues((current) => ({ ...current, ...Object.fromEntries(snapped) }));
    },
    [definition],
  );

  const state = useMemo<SandboxState>(
    () => ({
      id,
      definition,
      values,
      text: formatValues(definition.params, values),
      set,
      shuffle: () => set(shuffleValues(definition, values)),
      reset: () => {
        setValues(initialValues(definition.params));
        setResets((count) => count + 1);
      },
      resets,
    }),
    [id, definition, values, set, resets],
  );

  return <SandboxContext value={state}>{children}</SandboxContext>;
}
