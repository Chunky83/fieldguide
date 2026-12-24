export const RATIOS = ["1.125", "1.2", "1.25", "1.333", "1.5", "1.618"] as const;
export type Ratio = (typeof RATIOS)[number];

export const RATIO_NAMES: Record<Ratio, string> = {
  "1.125": "a major second",
  "1.2": "a minor third",
  "1.25": "a major third",
  "1.333": "a perfect fourth",
  "1.5": "a perfect fifth",
  "1.618": "the golden ratio",
};

// Neighbors closer than this look like the same size.
const SEEN_GAP = 2.25;
// A bigger top step leaves room for only a few letters in a narrow column.
const COLUMN_TOP = 72;
const READABLE = 12;

export interface Step {
  id: string;
  role: string;
  px: number;
}

const cut = (value: number, places: number) => Number(value.toFixed(places));

// Largest first, with one step below the base.
export function scale(base: number, ratio: number, steps: number, round = false): number[] {
  return Array.from({ length: steps + 2 }, (_, i) => cut(base * ratio ** (steps - i), round ? 0 : 2));
}

export function rem(px: number): number {
  return cut(px / 16, 4);
}

function roles(steps: number) {
  const headings = Array.from({ length: steps }, (_, i) => `H${i + 1}`);
  // From four steps up, the largest is a display size and the headings start below it.
  const above = steps < 4 ? headings : ["Display", ...headings.slice(0, -1)];
  return [...above, "Body", "Small"];
}

export function typeScale(base: number, ratio: number, steps: number, round: boolean): Step[] {
  const sizes = scale(base, ratio, steps, round);
  return roles(steps).map((role, i) => ({ id: role.toLowerCase(), role, px: sizes[i] }));
}

export type Finding =
  | { kind: "close"; upper: Step; lower: Step; gap: number; flagged: readonly Step[] }
  | { kind: "large" | "small"; step: Step; flagged: readonly Step[] }
  | { kind: "clear"; flagged: readonly Step[] };

// Judges the sizes as they are shown, so the verdict always agrees with the numbers next to it.
export function judge(steps: readonly Step[]): Finding {
  const pairs = steps
    .slice(1)
    .map((lower, i) => ({ upper: steps[i], lower, gap: cut(steps[i].px - lower.px, 2) }))
    .filter(({ gap }) => gap < SEEN_GAP);
  if (pairs.length > 0) {
    // A heading that reads like body text matters most.
    const worst = pairs.find(({ lower }) => lower.id === "body") ?? pairs[pairs.length - 1];
    const flagged = steps.filter((step) => pairs.some(({ upper, lower }) => step === upper || step === lower));
    return { kind: "close", ...worst, flagged };
  }
  const large = steps.filter(({ px }) => px > COLUMN_TOP);
  if (large.length > 0) return { kind: "large", step: large[0], flagged: large };
  const small = steps.filter(({ px }) => px < READABLE);
  if (small.length > 0) return { kind: "small", step: small[0], flagged: small };
  return { kind: "clear", flagged: [] };
}

export function toCss(steps: readonly Step[]): string {
  const lines = steps.map(({ id, px }) => `  --text-${id}: ${rem(px)}rem; /* ${px}px */`);
  return `:root {\n${lines.join("\n")}\n}`;
}
