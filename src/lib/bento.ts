// Columns by rows.
export const TILE_SIZES = ["1x1", "2x1", "1x2", "2x2"] as const;
export type TileSize = (typeof TILE_SIZES)[number];

export function nextSize(size: TileSize): TileSize {
  return TILE_SIZES[(TILE_SIZES.indexOf(size) + 1) % TILE_SIZES.length];
}

export function tileSpan(size: TileSize): { cols: number; rows: number } {
  const [cols, rows] = size.split("x").map(Number);
  return { cols, rows };
}

// Follows CSS `grid-auto-flow: dense`, so the holes are where the browser leaves them.
export function packTiles(sizes: readonly TileSize[], columns: number) {
  const taken = new Set<string>();
  let rows = 0;
  for (const size of sizes) {
    const span = tileSpan(size);
    const cellsAt = (top: number, left: number) =>
      Array.from({ length: span.rows * span.cols }, (_, i) =>
        `${top + Math.floor(i / span.cols)}:${left + (i % span.cols)}`,
      );
    for (let slot = 0; ; slot++) {
      const top = Math.floor(slot / columns);
      const left = slot % columns;
      const cells = cellsAt(top, left);
      if (left + span.cols > columns || cells.some((cell) => taken.has(cell))) continue;
      cells.forEach((cell) => taken.add(cell));
      rows = Math.max(rows, top + span.rows);
      break;
    }
  }
  return { rows, holes: rows * columns - taken.size };
}

const COUNTS = ["no", "one", "two", "three", "four", "five", "six"];

// Biggest first, like "one 2x2, two 1x2 and three 1x1".
export function countSizes(sizes: readonly TileSize[]): string {
  const parts = [...TILE_SIZES].reverse().flatMap((size) => {
    const count = sizes.filter((other) => other === size).length;
    return count > 0 ? [`${COUNTS[count] ?? count} ${size}`] : [];
  });
  return new Intl.ListFormat("en-GB").format(parts);
}
