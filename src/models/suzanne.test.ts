import { expect, it } from "vitest";
import { BANDS, suzanne } from "@/models/suzanne";

it("reads the whole model, in the middle, with every triangle in one band", () => {
  const corners = suzanne.getAttribute("position").count;
  expect(corners).toBe(968 * 3);
  suzanne.computeBoundingBox();
  expect(suzanne.boundingBox?.min.y).toBeCloseTo(-(suzanne.boundingBox?.max.y ?? 0));

  expect(suzanne.groups).toHaveLength(BANDS);
  let next = 0;
  for (const { start, count } of suzanne.groups) {
    expect(start).toBe(next);
    expect(count % 3).toBe(0);
    next += count;
  }
  expect(next).toBe(corners);
});
