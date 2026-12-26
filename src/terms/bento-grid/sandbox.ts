import { live, range, sandbox, stage } from "@/lib/params";
import { countSizes, type TileSize } from "./model";

const EVEN_GRID: TileSize[] = ["1x1", "1x1", "1x1", "1x1", "1x1", "1x1"];
const BENTO: TileSize[] = ["2x2", "1x1", "1x1", "1x2", "1x2", "2x1"];

export const settings = sandbox({
  params: {
    columns: range("Columns", { min: 3, max: 6, step: 1, initial: 4 }),
    gap: range("Gap", { min: 0, max: 24, step: 2, initial: 12, unit: "px" }),
    radius: range("Corner radius", { min: 0, max: 28, step: 2, initial: 16, unit: "px" }),
    tiles: stage<TileSize[]>("Tile sizes", BENTO, EVEN_GRID),
  },
  presets: {
    Bento: { columns: 4, gap: 12, radius: 16, tiles: BENTO },
    "Even grid": { columns: 3, gap: 12, radius: 16, tiles: EVEN_GRID },
    "Tight and sharp": { columns: 4, gap: 4, radius: 4, tiles: BENTO },
  },
  prompt: (v, t) => {
    const heroes = v.tiles.filter((size) => size === "2x2").length;
    const lead =
      heroes === 0 ? "Use no hero tile" : heroes === 1 ? "Lead with the 2x2 hero tile" : "Let the 2x2 tiles share the lead";
    return live`Lay the features out as a bento grid: ${t.columns} columns with ${countSizes(v.tiles)} tiles, ${t.gap} gaps and a consistent ${t.radius} corner radius. ${lead} and leave no empty cells.`;
  },
});
