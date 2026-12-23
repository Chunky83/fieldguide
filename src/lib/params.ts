import { hslToHex } from "@/lib/color";

interface ParamBase<V> {
  label: string;
  initial: V;
  hint?: string;
  // Changes how you look at the demo, not what you would ask for. The prompt ignores it.
  view?: boolean;
}

export interface RangeParam extends ParamBase<number> {
  kind: "range";
  min: number;
  max: number;
  step: number;
  unit: string;
}

export interface ChoiceParam<O extends string = string> extends ParamBase<O> {
  kind: "choice";
  options: readonly O[];
}

export interface ToggleParam extends ParamBase<boolean> {
  kind: "toggle";
}

export interface ColorParam extends ParamBase<string> {
  kind: "color";
}

export interface TextParam extends ParamBase<string> {
  kind: "text";
  maxLength: number;
}

// Changed by hand on the stage, like clicking a tile, so the panel shows no control for it.
export interface StageParam<V = unknown> extends ParamBase<V> {
  kind: "stage";
  // Any other valid value. Tests use it to prove that the prompt follows the stage.
  sample: V;
}

export type Param =
  | RangeParam
  | ChoiceParam
  | ToggleParam
  | ColorParam
  | TextParam
  | StageParam;

export type Params = Record<string, Param>;
export type ValuesOf<P extends Params> = { [K in keyof P]: P[K]["initial"] };
export type TextOf<P extends Params> = { [K in keyof P]: string };

type Extras = Pick<ParamBase<unknown>, "hint" | "view">;

export function range(
  label: string,
  options: { min: number; max: number; step: number; initial: number; unit?: string } & Extras,
): RangeParam {
  return { kind: "range", label, unit: "", ...options };
}

export function choice<const O extends string>(
  label: string,
  options: readonly O[],
  initial: NoInfer<O>,
  extras: Extras = {},
): ChoiceParam<O> {
  return { kind: "choice", label, options, initial, ...extras };
}

export function toggle(label: string, initial: boolean, extras: Extras = {}): ToggleParam {
  return { kind: "toggle", label, initial, ...extras };
}

export function color(label: string, initial: string, extras: Extras = {}): ColorParam {
  return { kind: "color", label, initial, ...extras };
}

export function text(
  label: string,
  initial: string,
  { maxLength, ...extras }: { maxLength: number } & Extras,
): TextParam {
  return { kind: "text", label, initial, maxLength, ...extras };
}

export function stage<V>(label: string, initial: V, sample: V): StageParam<V> {
  return { kind: "stage", label, initial, sample };
}

export interface Segment {
  text: string;
  // Follows a control, so the prompt card highlights it.
  live: boolean;
}

export type Live = readonly Segment[];

// Tags a prompt template. Every value inside ${...} counts as live.
export function live(strings: TemplateStringsArray, ...parts: (string | number | Live)[]): Live {
  const out: Segment[] = [];
  const push = ({ text, live }: Segment) => {
    const last = out.at(-1);
    if (last && !last.live && !live) last.text += text;
    else if (text) out.push({ text, live });
  };
  strings.forEach((plain, index) => {
    push({ text: plain, live: false });
    const part = parts[index];
    if (part === undefined) return;
    if (typeof part === "object") part.forEach(push);
    else push({ text: String(part), live: true });
  });
  return out;
}

export interface Sandbox<P extends Params = Params> {
  params: P;
  // A preset only changes the settings it lists.
  presets?: Record<string, Partial<ValuesOf<P>>>;
  // `values` are raw, for decisions. `text` has the same values as the panel shows them.
  prompt(values: ValuesOf<P>, text: TextOf<P>): Live;
  // Replaces the random pick where a random mix would look bad.
  shuffle?(random: () => number): Partial<ValuesOf<P>>;
  // Puts the panel under the stage, for demos that need the full width.
  wide?: boolean;
}

export function sandbox<const P extends Params>(definition: Sandbox<P>): Sandbox<P> {
  return definition;
}

function entriesOf(params: Params) {
  return Object.entries(params);
}

function decimals(step: number) {
  return String(step).split(".")[1]?.length ?? 0;
}

export function formatValue(param: Param, value: unknown): string {
  if (param.kind === "range") {
    return `${Number(value).toFixed(decimals(param.step))}${param.unit}`;
  }
  if (param.kind === "toggle") return value ? "on" : "off";
  return String(value);
}

export function formatValues<P extends Params>(params: P, values: ValuesOf<P>): TextOf<P> {
  return Object.fromEntries(
    entriesOf(params).map(([key, param]) => [key, formatValue(param, values[key])]),
  ) as TextOf<P>;
}

export function initialValues<P extends Params>(params: P): ValuesOf<P> {
  return Object.fromEntries(
    entriesOf(params).map(([key, param]) => [key, param.initial]),
  ) as ValuesOf<P>;
}

// Every change goes through this, so dragging on the stage obeys the slider's range and steps.
export function snap(param: Param, value: unknown): unknown {
  if (param.kind !== "range") return value;
  const { min, max, step } = param;
  const steps = Math.round((Number(value) - min) / step);
  const snapped = Math.min(max, Math.max(min, min + steps * step));
  return Number(snapped.toFixed(decimals(step)));
}

function matches<P extends Params>(part: Partial<ValuesOf<P>>, values: ValuesOf<P>) {
  return Object.entries(part).every(
    ([key, value]) => JSON.stringify(value) === JSON.stringify(values[key]),
  );
}

function drawValues<P extends Params>(
  { params, shuffle }: Sandbox<P>,
  random: () => number,
): Partial<ValuesOf<P>> {
  if (shuffle) return shuffle(random);
  const picks = entriesOf(params).flatMap(([key, param]): [string, unknown][] => {
    if (param.view) return [];
    if (param.kind === "range") {
      return [[key, snap(param, param.min + random() * (param.max - param.min))]];
    }
    if (param.kind === "choice") {
      return [[key, param.options[Math.floor(random() * param.options.length)]]];
    }
    if (param.kind === "toggle") return [[key, random() < 0.5]];
    if (param.kind === "color") {
      return [[key, hslToHex(random() * 360, 55 + random() * 35, 42 + random() * 20)]];
    }
    return [];
  });
  return Object.fromEntries(picks) as Partial<ValuesOf<P>>;
}

export function shuffleValues<P extends Params>(
  definition: Sandbox<P>,
  current: ValuesOf<P>,
  random: () => number = Math.random,
): Partial<ValuesOf<P>> {
  let next = drawValues(definition, random);
  // With few settings, a draw is often what you already have, and the button would seem broken.
  for (let draws = 1; draws < 50 && matches(next, current); draws++) next = drawValues(definition, random);
  return next;
}

export function activePreset<P extends Params>(
  { presets = {} }: Sandbox<P>,
  values: ValuesOf<P>,
): string | null {
  return Object.keys(presets).find((name) => matches(presets[name], values)) ?? null;
}

export function renderPrompt<P extends Params>(definition: Sandbox<P>, values: ValuesOf<P>): Live {
  return definition.prompt(values, formatValues(definition.params, values));
}

export function promptText(segments: Live): string {
  return segments.map((segment) => segment.text).join("");
}
