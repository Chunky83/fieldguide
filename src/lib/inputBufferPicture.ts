import {
  DROP,
  TOO_LONG,
  countsForLanding,
  pressKind,
  type Drop,
  type Press,
  type PressKind,
} from "@/lib/inputBuffer";

export const PICTURE_HEIGHT = 306;

const PLAYER = 28;
const FLOOR = 172;
const START_Y = 52;
const HOP_HEIGHT = 56;
const BAND_TOP = 46;
const AXIS = 250;
const SIDE = 26;
const LABEL: Record<PressKind, string> = { kept: "kept", lost: "too early", ground: "after" };

function cssVar(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

// The top of the box at a moment of the drop.
function boxTop(at: number, jumpAt: number | null) {
  const standing = FLOOR - PLAYER;
  if (jumpAt !== null && at >= jumpAt) {
    const u = Math.min(1, (at - jumpAt) / DROP.hop);
    return standing - HOP_HEIGHT * 4 * u * (1 - u);
  }
  const fallen = Math.min(1, at / DROP.landing);
  return START_Y + (standing - START_Y) * fallen * fallen;
}

// The scene and the timeline share one time axis, so a tick sits under the place of its press.
export function drawPicture(
  ctx: CanvasRenderingContext2D,
  width: number,
  drop: Drop,
  windowMs: number,
  playing: boolean,
) {
  const color = {
    accent: cssVar("--fg-accent", "#2563eb"),
    good: cssVar("--fg-ok", "#15803d"),
    bad: cssVar("--fg-bad", "#b91c1c"),
    text: cssVar("--fg-text", "#111827"),
    secondary: cssVar("--fg-secondary", "#555d6b"),
    edge: cssVar("--fg-edge", "#868d9a"),
    surface: cssVar("--fg-surface", "#ffffff"),
  };
  const inkOf: Record<PressKind, string> = { kept: color.good, lost: color.bad, ground: color.accent };
  const x = (at: number) => SIDE + (at / DROP.span) * (width - SIDE * 2);
  const landingX = x(DROP.landing);
  // Example presses show from the start of a drop, so the idea is there at any moment.
  const { presses } = drop;
  const kept = presses.filter((press) => countsForLanding(press.at, DROP.landing, windowMs));
  const jumpAt = drop.landed && !drop.example ? drop.jumpAt : kept.length > 0 ? DROP.landing : null;
  const isOld = (press: Press) => press.at <= DROP.landing - TOO_LONG && kept.includes(press);
  const now = Math.min(drop.clock, DROP.span);
  const font = (weight: number, size: number) => {
    ctx.font = `${weight} ${size}px 'Inter Variable', Inter, sans-serif`;
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const box = (at: number, top: number) => {
    ctx.beginPath();
    ctx.roundRect(x(at) - PLAYER / 2, top, PLAYER, PLAYER, 8);
  };
  // A filled dot, a cross and a ring, so the three differ without their colors.
  const mark = (kind: PressKind, cx: number, cy: number) => {
    ctx.strokeStyle = inkOf[kind];
    ctx.fillStyle = inkOf[kind];
    ctx.lineWidth = 2.5;
    if (kind === "lost") {
      line(cx - 5, cy - 5, cx + 5, cy + 5);
      line(cx - 5, cy + 5, cx + 5, cy - 5);
      return;
    }
    ctx.beginPath();
    ctx.arc(cx, cy, kind === "kept" ? 6 : 5, 0, Math.PI * 2);
    if (kind === "kept") ctx.fill();
    else ctx.stroke();
  };

  ctx.clearRect(0, 0, width, PICTURE_HEIGHT);
  ctx.textBaseline = "alphabetic";

  const bandX = x(DROP.landing - windowMs);
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = color.accent;
  ctx.fillRect(bandX, BAND_TOP, landingX - bandX, AXIS - BAND_TOP);
  ctx.globalAlpha = 1;

  // The ledge it drops from, and the platform it lands on.
  ctx.fillStyle = color.secondary;
  ctx.beginPath();
  ctx.roundRect(0, START_Y + PLAYER, x(0) + PLAYER / 2, 10, [0, 6, 6, 0]);
  ctx.roundRect(x(DROP.landing - 150), FLOOR, width, 12, [6, 0, 0, 6]);
  ctx.fill();

  ctx.strokeStyle = color.edge;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([2, 5]);
  ctx.beginPath();
  for (let at = 0; at <= DROP.span; at += 10) {
    const px = x(at);
    const py = boxTop(at, jumpAt) + PLAYER / 2;
    if (at === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = color.text;
  ctx.lineWidth = 1;
  line(landingX, BAND_TOP, landingX, AXIS + 6);

  // Where the box was at each press.
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 2;
  for (const press of presses) {
    ctx.strokeStyle = inkOf[pressKind(press.at, DROP.landing, windowMs)];
    box(press.at, boxTop(press.at, press.at > DROP.landing ? null : jumpAt));
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.fillStyle = color.accent;
  box(now, boxTop(now, jumpAt));
  ctx.fill();

  ctx.strokeStyle = color.edge;
  ctx.lineWidth = 1;
  line(x(0), AXIS, x(DROP.span), AXIS);
  font(500, 12);
  ctx.textAlign = "center";
  ctx.fillStyle = color.secondary;
  const labelStep = x(200) - x(0) < 60 ? 400 : 200;
  for (let at = DROP.landing % 100; at <= DROP.span; at += 100) {
    line(x(at), AXIS, x(at), AXIS + 4);
    const from = at - DROP.landing;
    if (from !== 0 && from % labelStep === 0) ctx.fillText(`${from > 0 ? "+" : ""}${from} ms`, x(at), AXIS + 17);
  }
  font(600, 12);
  ctx.fillStyle = color.text;
  ctx.fillText("Landing", landingX, AXIS + 17);

  if (playing && drop.clock <= DROP.span) {
    ctx.strokeStyle = color.accent;
    ctx.lineWidth = 2;
    line(x(drop.clock), AXIS - 12, x(drop.clock), AXIS + 6);
  }

  font(600, 12);
  let labelEnd = -Infinity;
  for (const press of [...presses].sort((a, b) => a.at - b.at)) {
    const kind = pressKind(press.at, DROP.landing, windowMs);
    const px = x(press.at);
    ctx.strokeStyle = inkOf[kind];
    ctx.lineWidth = 2;
    line(px, AXIS, px, AXIS - 18);
    mark(kind, px, AXIS - 22);
    const label = isOld(press) ? "still kept" : LABEL[kind];
    const half = ctx.measureText(label).width / 2;
    // Presses close together share the room, so only the first of them is named.
    if (px - half < labelEnd + 6) continue;
    labelEnd = px + half;
    ctx.fillStyle = color.text;
    ctx.fillText(label, px, AXIS - 34);
  }

  ctx.textAlign = "left";
  font(500, 13);
  ctx.fillStyle = color.text;
  const caption =
    windowMs === 0
      ? "No buffer: an early press is lost."
      : windowMs >= TOO_LONG
        ? "Too long: a press from high up still fires."
        : "A press a little early still counts.";
  ctx.fillText(caption, 12, 20);

  font(600, 12);
  ctx.textAlign = "right";
  ctx.fillStyle = color.text;
  const title = windowMs === 0 ? "No buffer window" : `Buffer window ${windowMs} ms`;
  ctx.fillText(title, Math.max(landingX, ctx.measureText(title).width + 8), BAND_TOP - 8);

  if (!playing || drop.landed || drop.example) {
    const [outcome, ink] =
      jumpAt === null
        ? ["Just lands", color.secondary]
        : jumpAt !== DROP.landing
          ? ["Jumps from the ground", color.accent]
          : presses.some(isOld)
            ? ["An old press fires", color.text]
            : ["Jumps on touchdown", color.good];
    ctx.textAlign = "left";
    ctx.fillStyle = ink;
    const left = Math.min(landingX + 8, width - ctx.measureText(outcome).width - 8);
    ctx.fillText(outcome, left, FLOOR + 27);
  }

  const legend: [PressKind, string][] = [
    ["kept", "Kept press"],
    ["lost", "Lost press"],
    ["ground", "After landing"],
  ];
  font(500, 12);
  ctx.textAlign = "left";
  let left = 12;
  for (const [kind, label] of legend) {
    mark(kind, left + 6, PICTURE_HEIGHT - 14);
    ctx.fillStyle = color.secondary;
    ctx.fillText(label, left + 17, PICTURE_HEIGHT - 10);
    left += ctx.measureText(label).width + 34;
  }
}
