import { describe, expect, it } from "vitest";
import { SIDES, SKIES, skyPainter, type SkyMood } from "@/lib/cubeTexture";

it("closes the box: each of its 8 corners belongs to 3 sides", () => {
  const corners = Object.values(SIDES).flatMap((look) =>
    [-1, 1].flatMap((u) => [-1, 1].map((v) => look(u, v).join())),
  );
  expect(new Set(corners).size).toBe(8);
  for (const corner of corners) expect(corners.filter((other) => other === corner)).toHaveLength(3);
});

describe.each(Object.keys(SKIES) as SkyMood[])("%s", (mood) => {
  const colorOf = skyPainter(mood);
  const brightness = (color: readonly number[]) => color[0] + color[1] + color[2];

  it("is brightest where its light is", () => {
    const [x, y, z] = SKIES[mood].lightFrom;
    const light = brightness(colorOf([x, y, z]));
    expect(light).toBeGreaterThan(brightness(colorOf([-x, y, -z])));
    expect(light).toBeGreaterThan(brightness(colorOf([x, -y, z])));
  });

  it("only makes colors that a screen can show", () => {
    for (let i = 0; i < 500; i++) {
      const [turn, y] = [i * 2.4, (i / 250) - 1];
      const color = colorOf([Math.cos(turn), y, Math.sin(turn)]);
      for (const channel of color) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      }
    }
  });
});
