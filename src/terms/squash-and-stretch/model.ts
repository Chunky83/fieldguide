const CONTACT = 0.09;
// A rigid ball touches the floor for no time at all, so its impact is still shown this long.
const SHORTEST_IMPACT = 0.02;
const SECONDS = 0.9;

export interface Pose {
  // How far the bottom of the ball is above the floor: 1 at the top of the arc.
  height: number;
  wide: number;
  tall: number;
}

// The share of a bounce on each side of the impact during which the ball touches the floor.
// Only a ball that squashes stays there: a rigid one leaves at once.
function contactTime(amount: number) {
  return CONTACT * Math.min(1, amount / 30);
}

// t counts bounces: 0 is the top of the arc and 0.5 is the middle of the impact. amount is in percent.
export function pose(t: number, amount: number, keepVolume: boolean): Pose {
  const fromImpact = Math.abs((t % 1) - 0.5);
  const contact = contactTime(amount);
  const touching = fromImpact < contact;
  // Falls freely, so speed grows evenly with time until the floor.
  const speed = (0.5 - fromImpact) / (0.5 - contact);
  // 1 is fully stretched and -1 fully squashed.
  const stretch = touching ? -Math.cos((Math.PI * fromImpact) / contact) : speed;
  const tall = 1 + (amount / 100) * stretch;
  return { height: touching ? 0 : 1 - speed ** 2, wide: keepVolume ? 1 / tall : 1, tall };
}

export type KeyPoseId = "top" | "falling" | "impact" | "leaving";

export function keyPoses(amount: number): { id: KeyPoseId; name: string; at: number }[] {
  const contact = contactTime(amount);
  return [
    { id: "top", name: "Top of the arc", at: 0 },
    { id: "falling", name: "Falling fast", at: 0.5 - contact },
    { id: "impact", name: "Impact", at: 0.5 },
    { id: "leaving", name: "Leaving", at: 0.5 + contact },
  ];
}

export function nearestKeyPose(t: number, amount: number): KeyPoseId {
  const contact = contactTime(amount);
  const phase = t % 1;
  const fromImpact = Math.abs(phase - 0.5);
  if (fromImpact < Math.max(contact / 2, SHORTEST_IMPACT)) return "impact";
  if (fromImpact > (0.5 + contact) / 2) return "top";
  return phase < 0.5 ? "falling" : "leaving";
}

export function bounceSeconds(tempo: number): number {
  return Number((SECONDS / tempo).toFixed(2));
}
