import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { sandboxes, type SandboxId } from "@/data/sandboxes";
import {
  formatValues,
  initialValues,
  shuffleValues,
  snap,
  type Params,
  type Sandbox,
  type TextOf,
  type ValuesOf,
} from "@/lib/params";

export interface SandboxState<P extends Params = Params> {
  id: SandboxId;
  definition: Sandbox<P>;
  values: ValuesOf<P>;
  // The same values with their units, as the panel and the prompt show them.
  text: TextOf<P>;
  set: (next: Partial<ValuesOf<P>>) => void;
  shuffle: () => void;
  reset: () => void;
  // Goes up on every reset, so a stage can put its own state back too.
  resets: number;
}

const SandboxContext = createContext<SandboxState | null>(null);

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

export function useSandboxState(): SandboxState {
  const state = useContext(SandboxContext);
  if (!state) throw new Error("This component has to be inside a SandboxProvider.");
  return state;
}

type ParamsOf<K extends SandboxId> = (typeof sandboxes)[K]["params"];

export function useSandbox<K extends SandboxId>(id: K): SandboxState<ParamsOf<K>> {
  const state = useSandboxState();
  if (state.id !== id) throw new Error(`The ${id} demo is running inside the ${state.id} sandbox.`);
  return state as unknown as SandboxState<ParamsOf<K>>;
}
