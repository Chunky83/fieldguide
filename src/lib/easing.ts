// x1, y1, x2, y2, as in a CSS cubic-bezier.
export type Curve = readonly [number, number, number, number];

// Time runs from 0 to 1. Progress does too, but it may dip below or shoot past.
export function easeAt([x1, y1, x2, y2]: Curve, t: number): number {
  const at = (u: number, a: number, b: number) =>
    3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (at(middle, x1, x2) < t) low = middle;
    else high = middle;
  }
  return at((low + high) / 2, y1, y2);
}

export interface EasingShape {
  // Reads after "Use", like "an ease-out".
  name: string;
  lesson: string;
}

// Judged by how fast the curve moves in its first and last 15%.
export function describeEasing(curve: Curve): EasingShape {
  const start = easeAt(curve, 0.15) / 0.15;
  const end = (1 - easeAt(curve, 0.85)) / 0.15;
  const samples = Array.from({ length: 41 }, (_, i) => easeAt(curve, i / 40));

  const overshoots = Math.max(...samples) > 1.005;
  if (Math.min(...samples) < -0.005) {
    return overshoots
      ? {
          name: "an anticipating and overshooting",
          lesson: "It backs up first, then passes the target. That is a lot of movement, so keep it rare.",
        }
      : {
          name: "an anticipating",
          lesson: "It backs up a little before it goes, like a wind-up. Playful, so save it for small moments.",
        };
  }
  if (overshoots) {
    return {
      name: "an overshooting",
      lesson: "It passes the target and comes back, which feels playful. Save it for small moments.",
    };
  }
  if (Math.abs(start - 1) < 0.12 && Math.abs(end - 1) < 0.12) {
    return {
      name: "a linear",
      lesson: "The speed never changes, so it looks mechanical. Good for spinners, wrong for UI movement.",
    };
  }
  if (start >= 1 && end < 1) {
    return {
      name: "an ease-out",
      lesson: "It starts fast and settles gently. Use it for things that enter the screen.",
    };
  }
  if (start < 1 && end >= 1) {
    return {
      name: "an ease-in",
      lesson: "It starts slowly and speeds up. Use it for things that leave the screen.",
    };
  }
  if (start < 1) {
    return {
      name: "an ease-in-out",
      lesson: "It is slow at both ends. Use it for things that move from one spot to another.",
    };
  }
  return {
    name: "a slow-middle",
    lesson: "It rushes both ends and hesitates in the middle. That almost always feels wrong.",
  };
}
