import { createContext, useContext, type Context } from "react";
import type { SandboxId, sandboxes } from "@/data/sandboxes";
import type { Params, Sandbox, TextOf, ValuesOf } from "@/lib/params";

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

// Hot reload can run this file again while pages are open. Every run has to hand out the same
// context, because a second one would cut those pages off from their settings.
const kept: { context?: Context<SandboxState | null> } = import.meta.hot?.data ?? {};
export const SandboxContext = (kept.context ??= createContext<SandboxState | null>(null));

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
