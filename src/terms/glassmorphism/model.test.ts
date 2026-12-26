import { describe, expect, it } from "vitest";
import { GLASS_STAGE, worstContrast } from "./model";

describe("glass contrast", () => {
  const spot = { width: 620, blur: 0, fill: 0 } as const;
  const { pane } = GLASS_STAGE;

  it("drops when dark text sits on the blue circle, and more white fill brings it back", () => {
    const pale = worstContrast({ ...spot, x: 330, y: 62, text: "Dark" });
    const overBlue = { ...spot, x: 72 - pane.width / 2, y: 68 - pane.height / 2, text: "Dark" } as const;
    expect(pale).toBeGreaterThan(12);
    expect(worstContrast(overBlue)).toBeLessThan(4.5);
    expect(worstContrast({ ...overBlue, fill: 0.6 })).toBeGreaterThan(4.5);
  });

  it("shows why light text on frosted glass is a trap", () => {
    expect(worstContrast({ x: 168, y: 62, width: 620, blur: 16, fill: 0.18, text: "Light" })).toBeLessThan(2);
  });
});
