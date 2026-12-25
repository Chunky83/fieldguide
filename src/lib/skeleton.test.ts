import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import { contentShift, movementLabel, shiftCaption, SKELETON_LINES, tooQuick } from "@/lib/skeleton";

describe("skeleton screen", () => {
  it("takes the longest way any shared part has to go, up or down", () => {
    expect(contentShift({ picture: 104, button: 228 }, { picture: 104, button: 228 })).toBe(0);
    expect(contentShift({ picture: 28, button: 136 }, { picture: 104, button: 228 })).toBe(92);
    expect(contentShift({ picture: 120, button: 200 }, { picture: 80, button: 196 })).toBe(40);
  });

  it("states the result in numbers", () => {
    expect(shiftCaption(0)).toBe("Nothing moves when the content arrives.");
    expect(shiftCaption(28)).toBe("The content moves 28 px when it arrives.");
  });

  it("names the movement, also when it has to stand still", () => {
    expect(movementLabel("Shimmer", false)).toBe("Shimmer");
    expect(movementLabel("Pulse", false)).toBe("Pulse");
    expect(movementLabel("Shimmer", true)).toBe("Shimmer, paused: your system asks for less motion");
    expect(movementLabel("Pulse", true)).toBe("Pulse, paused: your system asks for less motion");
    expect(movementLabel("None", true)).toBe("No movement");
  });

  it("has a line of text for every step of the slider", () => {
    expect(SKELETON_LINES).toHaveLength(sandboxes["skeleton-screen"].params.lines.max);
  });

  it("calls a wait under a second too quick, at each step of the slider", () => {
    const { min, step } = sandboxes["skeleton-screen"].params.time;
    const steps = (count: number) => min + count * step;
    expect(tooQuick(min)).toBe(true);
    expect(steps(6)).toBeCloseTo(0.9);
    expect(tooQuick(steps(6))).toBe(true);
    expect(steps(7)).toBeCloseTo(1);
    expect(tooQuick(steps(7))).toBe(false);
    expect(tooQuick(1.5)).toBe(false);
  });
});
