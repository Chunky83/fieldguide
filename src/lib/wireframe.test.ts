import { describe, expect, it } from "vitest";
import { leadBlock, WIREFRAME_SCREENS, WIREFRAME_VIEW, type Block } from "@/lib/wireframe";

const screens = Object.entries(WIREFRAME_SCREENS) as [keyof typeof WIREFRAME_SCREENS, readonly Block[]][];

describe.each(screens)("%s wireframe", (screen, blocks) => {
  it("keeps every block inside the frame and clear of the others", () => {
    blocks.forEach((a, i) => {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.x + a.w).toBeLessThanOrEqual(WIREFRAME_VIEW.width);
      expect(a.y + a.h).toBeLessThanOrEqual(WIREFRAME_VIEW.height);
      for (const b of blocks.slice(i + 1)) {
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        expect(apart, `${a.id} and ${b.id}`).toBe(true);
      }
    });
  });

  it("falls back to the main button for a block it does not have", () => {
    expect(leadBlock(screen, "title").id).toBe("title");
    expect(leadBlock(screen, "nope").id).toBe("action");
  });
});
