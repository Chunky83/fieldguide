export const DISCLOSURE_STYLES = ["All visible", "Behind Advanced", "In steps"] as const;
export type DisclosureStyle = (typeof DISCLOSURE_STYLES)[number];

export interface ExportOption {
  id: string;
  label: string;
  // Each choice with the words that stand for it where its label is out of sight.
  choices: readonly (readonly [value: string, short: string])[];
}

// In the order people change them: the first three are what most exports need.
export const EXPORT_OPTIONS: readonly ExportOption[] = [
  { id: "format", label: "Format", choices: [["PNG", "PNG"], ["JPG", "JPG"], ["SVG", "SVG"], ["PDF", "PDF"]] },
  { id: "scale", label: "Scale", choices: [["2x", "2x"], ["1x", "1x"], ["3x", "3x"]] },
  {
    id: "background",
    label: "Background",
    choices: [["Transparent", "transparent"], ["White", "white background"]],
  },
  { id: "profile", label: "Color profile", choices: [["sRGB", "sRGB"], ["Display P3", "Display P3"]] },
  {
    id: "compression",
    label: "Compression",
    choices: [["Lossless", "lossless"], ["Smaller file", "smaller file"]],
  },
  {
    id: "padding",
    label: "Padding",
    choices: [["None", "no padding"], ["8 px", "8 px padding"], ["16 px", "16 px padding"]],
  },
  {
    id: "naming",
    label: "File name",
    choices: [["Layer name", "named by layer"], ["Layer and scale", "named with scale"]],
  },
  { id: "metadata", label: "Metadata", choices: [["Remove", "no metadata"], ["Keep", "metadata kept"]] },
  { id: "dithering", label: "Dithering", choices: [["Off", "no dithering"], ["On", "dithered"]] },
  {
    id: "resampling",
    label: "Resampling",
    choices: [["Detailed", "detailed resampling"], ["Smooth", "smooth resampling"]],
  },
];

export const OPTION_COUNT = EXPORT_OPTIONS.length;
export const COMMON_COUNT = 3;

export type ExportValues = Readonly<Record<string, string>>;

export const EXPORT_DEFAULTS: ExportValues = Object.fromEntries(
  EXPORT_OPTIONS.map(({ id, choices }) => [id, choices[0][0]]),
);

export function countOf(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

// In steps, every step holds as many options as the first one, and the last holds what is left.
export function stepCount(first: number) {
  return Math.ceil(OPTION_COUNT / first);
}

interface Place {
  open?: boolean;
  step?: number;
}

export function optionsInView(
  style: DisclosureStyle,
  first: number,
  { open = false, step = 0 }: Place = {},
): readonly ExportOption[] {
  if (style === "All visible") return EXPORT_OPTIONS;
  if (style === "Behind Advanced") return open ? EXPORT_OPTIONS : EXPORT_OPTIONS.slice(0, first);
  const at = Math.min(step, stepCount(first) - 1);
  return EXPORT_OPTIONS.slice(at * first, (at + 1) * first);
}

export function optionsOutOfView(style: DisclosureStyle, first: number, place?: Place) {
  const inView = optionsInView(style, first, place);
  return EXPORT_OPTIONS.filter((option) => !inView.includes(option));
}

export function summarize(options: readonly ExportOption[], values: ExportValues) {
  const words = options.map(
    ({ id, choices }) => (choices.find(([value]) => value === values[id]) ?? choices[0])[1],
  );
  if (words.length <= 3) return words.join(", ");
  return `${words.slice(0, 3).join(", ")}, and ${words.length - 3} more`;
}
