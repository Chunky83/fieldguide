export type LayerId = "sun" | "mountains" | "hills" | "trees" | "front";

export interface View {
  x: number;
  y: number;
}

export const VIEW_LIMIT = 100;

// From far to near.
const PLANES: Record<number, LayerId[]> = {
  2: ["mountains", "front"],
  3: ["mountains", "hills", "front"],
  4: ["mountains", "hills", "trees", "front"],
  5: ["sun", "mountains", "hills", "trees", "front"],
};

export const layerIds = (count: number): LayerId[] => PLANES[count];

// 0 is the farthest layer and 1 the nearest.
export const layerDepth = (index: number, count: number) => index / (count - 1);

// The farthest layer keeps a trace of movement at full depth, so it does not look pinned to the glass.
export const farSpeed = (setting: number) => Math.max(0.05, (100 - setting) / 100);

export const speed = (depth: number, setting: number) => farSpeed(setting) + (1 - farSpeed(setting)) * depth;

export const offset = (view: number, depth: number, setting: number) => view * speed(depth, setting);

export function formatSpeed(value: number): string {
  const rounded = Math.round(value * 100);
  return (rounded / 100).toFixed(rounded % 10 === 0 ? 1 : 2);
}

const settle = (value: number) =>
  Math.min(VIEW_LIMIT, Math.max(-VIEW_LIMIT, Math.round(value))) || 0;

export const moveView = (from: View, x: number, y: number): View => ({
  x: settle(from.x + x),
  y: settle(from.y + y),
});

const describe = (more: string, less: string) => (value: number) =>
  value === 0 ? "center" : `${Math.abs(value)}% ${value > 0 ? more : less}`;

export const describeView = describe("right", "left");
export const describeHeight = describe("up", "down");
