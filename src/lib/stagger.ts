export type Origin = "First" | "Last" | "Center" | "Edges";
export type Layout = "List" | "Grid";

// Longer than this and people notice that they are waiting.
export const BUDGET = 1000;

// Up to 4 tiles stay in one row, so that no grid is a square with every tile as far from its middle.
export function columns(count: number): number {
  return count <= 4 ? count : Math.ceil(Math.sqrt(count));
}

// How many delays each item waits. In a grid the distance counts rows plus columns.
export function steps(count: number, from: Origin, layout: Layout): number[] {
  const across = layout === "Grid" ? columns(count) : 1;
  const places = Array.from({ length: count }, (_, i) => [i % across, Math.floor(i / across)]);
  const middle = [(across - 1) / 2, (Math.ceil(count / across) - 1) / 2];
  const origin = from === "First" ? places[0] : from === "Last" ? places[count - 1] : middle;
  const far = places.map(([x, y]) => Math.abs(x - origin[0]) + Math.abs(y - origin[1]));
  const nearest = Math.min(...far);
  const farthest = Math.max(...far);
  return far.map((distance) => (from === "Edges" ? farthest - distance : distance - nearest));
}

export function total(delay: number, duration: number, waits: readonly number[]): number {
  return delay * Math.max(0, ...waits) + duration;
}

// The time axis stays at one second until the entrance outgrows it.
export function axisEnd(length: number): number {
  return Math.max(BUDGET, Math.ceil(length / 500) * 500);
}

export function spell(milliseconds: number): string {
  return milliseconds > BUDGET ? `${milliseconds / 1000} s` : `${milliseconds} ms`;
}
