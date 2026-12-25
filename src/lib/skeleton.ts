export const SKELETON_LINES = [
  "Found this ridge trail on Sunday.",
  "Four hours up and two hours down.",
  "Bring water, there is no shade.",
  "The view from the top is worth it.",
];

export type Effect = "None" | "Pulse" | "Shimmer";

// Where the parts that both layouts have start, in pixels from the top of their layer.
export interface PartTops {
  picture: number;
  button: number;
}

export function contentShift(skeleton: PartTops, content: PartTops): number {
  return Math.max(Math.abs(content.picture - skeleton.picture), Math.abs(content.button - skeleton.button));
}

export function shiftCaption(shift: number): string {
  return shift === 0
    ? "Nothing moves when the content arrives."
    : `The content moves ${shift} px when it arrives.`;
}

export function movementLabel(effect: Effect, reduced: boolean): string {
  if (effect === "None") return "No movement";
  return reduced ? `${effect}, paused: your system asks for less motion` : effect;
}

// Under a second a wait needs no placeholder, which is where Nielsen Norman Group draws the line.
// A slider's tenths are not exact numbers, so the test is on whole tenths.
export function tooQuick(seconds: number): boolean {
  return Math.round(seconds * 10) < 10;
}
