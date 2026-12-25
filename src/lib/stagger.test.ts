import { describe, expect, it } from "vitest";
import { axisEnd, columns, spell, steps, total } from "@/lib/stagger";

describe("steps in a list", () => {
  it("counts from the first or the last item", () => {
    expect(steps(4, "First", "List")).toEqual([0, 1, 2, 3]);
    expect(steps(4, "Last", "List")).toEqual([3, 2, 1, 0]);
  });

  it("starts in the middle, with two items at once when the count is even", () => {
    expect(steps(5, "Center", "List")).toEqual([2, 1, 0, 1, 2]);
    expect(steps(6, "Center", "List")).toEqual([2, 1, 0, 0, 1, 2]);
  });

  it("closes in from both ends", () => {
    expect(steps(5, "Edges", "List")).toEqual([0, 1, 2, 1, 0]);
    expect(steps(6, "Edges", "List")).toEqual([0, 1, 2, 2, 1, 0]);
  });
});

describe("steps in a grid", () => {
  it("counts rows plus columns from the first or the last tile", () => {
    expect(steps(9, "First", "Grid")).toEqual([0, 1, 2, 1, 2, 3, 2, 3, 4]);
    expect(steps(5, "Last", "Grid")).toEqual([2, 1, 2, 1, 0]);
  });

  it("ripples out from the middle and closes in from the corners", () => {
    expect(steps(12, "Center", "Grid")).toEqual([2, 1, 1, 2, 1, 0, 0, 1, 2, 1, 1, 2]);
    expect(steps(9, "Edges", "Grid")).toEqual([0, 1, 0, 1, 2, 1, 0, 1, 0]);
  });

  it("finds the middle when the last row is not full", () => {
    expect(steps(7, "Center", "Grid")).toEqual([2, 1, 2, 1, 0, 1, 2]);
    expect(steps(10, "Edges", "Grid")).toEqual([0, 1, 1, 0, 1, 2, 2, 1, 0, 1]);
  });

  it("never turns a stagger from the middle into everything at once", () => {
    for (let count = 3; count <= 12; count++) {
      expect(Math.max(...steps(count, "Center", "Grid")), `${count} tiles`).toBeGreaterThan(0);
      expect(Math.max(...steps(count, "Edges", "Grid")), `${count} tiles`).toBeGreaterThan(0);
    }
    expect(columns(4)).toBe(4);
    expect(columns(12)).toBe(4);
  });
});

describe("the total", () => {
  it("is the longest wait plus one item's move", () => {
    expect(total(60, 300, steps(6, "First", "List"))).toBe(600);
    expect(total(200, 600, steps(12, "First", "List"))).toBe(2800);
    expect(total(0, 300, steps(6, "Last", "List"))).toBe(300);
  });

  it("is said in seconds above one second, and widens the axis", () => {
    expect(spell(1000)).toBe("1000 ms");
    expect(spell(2800)).toBe("2.8 s");
    expect(axisEnd(600)).toBe(1000);
    expect(axisEnd(2800)).toBe(3000);
    expect(axisEnd(2200)).toBe(2500);
  });
});
