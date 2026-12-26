export interface Spring {
  stiffness: number;
  damping: number;
  mass: number;
}

// Close enough to the target to look finished.
const SETTLED = 0.01;
const LONGEST = 20;
const RATE = 240;

// Below 1 it bounces, above 1 it creeps in slowly.
function dampingRatio({ stiffness, damping, mass }: Spring) {
  return damping / (2 * Math.sqrt(stiffness * mass));
}

// Let go at 0 and pulled toward 1.
export function springAt(spring: Spring, seconds: number): number {
  const pace = Math.sqrt(spring.stiffness / spring.mass);
  const ratio = dampingRatio(spring);
  const decay = ratio * pace;
  const swing = pace * Math.sqrt(Math.abs(1 - ratio * ratio));

  if (swing < 1e-6) return 1 - Math.exp(-pace * seconds) * (1 + pace * seconds);
  if (ratio < 1) {
    const wave = Math.cos(swing * seconds) + (decay / swing) * Math.sin(swing * seconds);
    return 1 - Math.exp(-decay * seconds) * wave;
  }
  const [slow, fast] = [decay - swing, decay + swing];
  return 1 - (fast * Math.exp(-slow * seconds) - slow * Math.exp(-fast * seconds)) / (fast - slow);
}

export interface SpringFeel {
  // Past the target, as a percentage of the distance.
  overshoot: number;
  // Seconds until it stays within 1% of the target.
  settle: number;
}

export function springFeel(spring: Spring): SpringFeel {
  const ratio = dampingRatio(spring);
  const past = ratio < 1 ? Math.exp((-Math.PI * ratio) / Math.sqrt(1 - ratio * ratio)) : 0;
  let last = LONGEST * RATE;
  while (last > 0 && Math.abs(springAt(spring, last / RATE) - 1) <= SETTLED) last--;
  return { overshoot: Math.round(past * 100), settle: (last + 1) / RATE };
}
