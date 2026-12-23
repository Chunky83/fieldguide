import { describe, expect, it } from "vitest";
import { countSizes, nextSize, packTiles, TILE_SIZES, type TileSize } from "@/lib/bento";

const BENTO: TileSize[] = ["2x2", "1x1", "1x1", "1x2", "1x2", "2x1"];

describe("bento grid", () => {
  it("fills later gaps with small tiles, like a dense CSS grid", () => {
    expect(packTiles(BENTO, 4)).toEqual({ rows: 3, holes: 0 });
    expect(packTiles(["2x1", "2x1", "1x1", "1x1"], 3)).toEqual({ rows: 2, holes: 0 });
  });

  it("counts the cells nothing fills", () => {
    expect(packTiles(Array<TileSize>(6).fill("1x1"), 4)).toEqual({ rows: 2, holes: 2 });
    expect(packTiles(["2x2"], 3)).toEqual({ rows: 2, holes: 2 });
  });

  it("goes through every size and back to the first", () => {
    let size: TileSize = "1x1";
    const seen = TILE_SIZES.map(() => (size = nextSize(size)));
    expect(new Set(seen).size).toBe(4);
    expect(size).toBe("1x1");
  });

  it("counts the tiles in words, biggest first", () => {
    expect(countSizes(BENTO)).toBe("one 2x2, two 1x2, one 2x1 and two 1x1");
    expect(countSizes(Array<TileSize>(6).fill("1x1"))).toBe("six 1x1");
  });
});
