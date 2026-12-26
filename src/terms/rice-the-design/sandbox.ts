import { hslToHex } from "@/lib/color";
import { choice, color, live, sandbox, text, toggle } from "@/lib/params";
import { weakestColor } from "./model";

export const settings = sandbox({
  params: {
    bg: color("Background", "#0b1220"),
    fg: color("Text", "#e5e7eb"),
    accent: color("Accent", "#3b82f6"),
    ok: color("Success", "#34d399"),
    warn: color("Warning", "#fbbf24"),
    border: choice("Border", ["Square", "Rounded", "Double"], "Rounded"),
    symbol: text("Prompt symbol", "❯", { maxLength: 3 }),
    status: toggle("Status line", true),
  },
  presets: {
    Riced: { bg: "#0b1220", fg: "#e5e7eb", accent: "#3b82f6", ok: "#34d399", warn: "#fbbf24", border: "Rounded", symbol: "❯", status: true },
    Default: { bg: "#ffffff", fg: "#374151", accent: "#4b5563", ok: "#4b5563", warn: "#4b5563", border: "Square", symbol: "$", status: false },
    Ink: { bg: "#111827", fg: "#f9fafb", accent: "#60a5fa", ok: "#93c5fd", warn: "#fb7185", border: "Double", symbol: "λ", status: true },
    Amber: { bg: "#1a1206", fg: "#ffcf7d", accent: "#ff9f1c", ok: "#e9c46a", warn: "#ff6b35", border: "Square", symbol: ">", status: true },
  },
  shuffle: (random) => {
    const hue = random() * 360;
    const dark = random() < 0.75;
    return {
      bg: hslToHex(hue, 35, dark ? 9 : 95),
      fg: hslToHex(hue, 25, dark ? 88 : 18),
      accent: hslToHex(hue + 150 + random() * 60, 85, dark ? 66 : 36),
      ok: hslToHex(130 + random() * 40, 55, dark ? 64 : 28),
      warn: hslToHex(25 + random() * 30, 90, dark ? 64 : 30),
      border: (["Square", "Rounded", "Double"] as const)[Math.floor(random() * 3)],
      symbol: ["❯", "λ", "$", ">", "→"][Math.floor(random() * 5)],
      status: random() < 0.8,
    };
  },
  prompt: (v, t) => {
    const weakest = weakestColor(v);
    return live`Rice the terminal UI: a cohesive palette with ${t.bg} background, ${t.fg} text, ${t.accent} accent, ${t.ok} for success and ${t.warn} for warnings, ${v.border.toLowerCase()} box-drawing borders, ${v.status ? "a segmented status line" : "no status line"} and a “${v.symbol || "$"}” prompt symbol instead of default ANSI colors.${weakest.ratio >= 4.5 ? "" : live` ${`Raise the ${weakest.name} color to at least 4.5 to 1 against the background.`}`}`;
  },
});
