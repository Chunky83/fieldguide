import { blend, contrast, hexToRgb, type Rgb } from "@/lib/color";

// The demo draws this scene and the contrast check measures it, so both see the same colors.
export const GLASS_STAGE = {
  height: 220,
  pane: { width: 180, height: 96 },
  gradient: [
    { at: 0, color: "#dbeafe" },
    { at: 0.42, color: "#eff6ff" },
    { at: 1, color: "#fef3c7" },
  ],
  // Later circles sit on top. `right` is measured from the right edge.
  circles: [
    { left: 24, top: 20, size: 96, color: "#2563eb" },
    { left: 112, top: 64, size: 112, color: "#38bdf8" },
    { right: 32, top: 16, size: 80, color: "#f59e0b" },
  ],
} as const;

export const GLASS_TEXT = { Dark: "#111827", Light: "#ffffff" } as const;

// Half the size of the text block in the middle of the pane.
const TEXT_BOX = { x: 62, y: 20 };

function sceneAt(x: number, y: number, width: number): Rgb {
  const { height, circles, gradient } = GLASS_STAGE;
  for (const circle of [...circles].reverse()) {
    const radius = circle.size / 2;
    const left = "left" in circle ? circle.left : width - circle.right - circle.size;
    if (Math.hypot(x - left - radius, y - circle.top - radius) <= radius) {
      return hexToRgb(circle.color);
    }
  }
  const along = Math.min(1, Math.max(0, (x + y) / (width + height)));
  const next = Math.max(1, gradient.findIndex((stop) => stop.at >= along));
  const [from, to] = [gradient[next - 1], gradient[next]];
  return blend(hexToRgb(to.color), hexToRgb(from.color), (along - from.at) / (to.at - from.at));
}

const DIRECTIONS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
const RINGS = [0.5, 1, 1.5, 2];

function blurredAt(x: number, y: number, blur: number, width: number): Rgb {
  if (blur === 0) return sceneAt(x, y, width);
  const sum = [0, 0, 0];
  let total = 0;
  for (const ring of RINGS) {
    const weight = ring * Math.exp((-ring * ring) / 2);
    for (const angle of DIRECTIONS) {
      const color = sceneAt(
        x + Math.cos(angle) * ring * blur,
        y + Math.sin(angle) * ring * blur,
        width,
      );
      color.forEach((channel, i) => (sum[i] += channel * weight));
      total += weight;
    }
  }
  return sum.map((channel) => channel / total) as unknown as Rgb;
}

export function worstContrast(options: {
  x: number;
  y: number;
  width: number;
  blur: number;
  // White fill, 0 to 1. The setting is a percentage.
  fill: number;
  text: keyof typeof GLASS_TEXT;
}): number {
  const { pane } = GLASS_STAGE;
  const ink = hexToRgb(GLASS_TEXT[options.text]);
  const centerX = options.x + pane.width / 2;
  const centerY = options.y + pane.height / 2;
  let worst = 21;
  for (let column = -4; column <= 4; column++) {
    for (let row = -2; row <= 2; row++) {
      const behind = blurredAt(
        centerX + (column / 4) * TEXT_BOX.x,
        centerY + (row / 2) * TEXT_BOX.y,
        options.blur,
        options.width,
      );
      worst = Math.min(worst, contrast(ink, blend([255, 255, 255], behind, options.fill)));
    }
  }
  return worst;
}
