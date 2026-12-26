import { contrast, hexToRgb } from "@/lib/color";

export interface TerminalLook {
  bg: string;
  fg: string;
  accent: string;
  ok: string;
  warn: string;
  border: "Square" | "Rounded" | "Double";
  symbol: string;
  status: boolean;
}

export interface TerminalLine {
  text: string;
  tone?: "accent" | "ok" | "warn";
}

export interface TerminalReply {
  lines: TerminalLine[];
  set?: Partial<TerminalLook>;
  clear?: boolean;
}

const COLOR_COMMANDS = {
  background: "bg",
  text: "fg",
  accent: "accent",
  success: "ok",
  warning: "warn",
} as const;

const BORDERS = ["Square", "Rounded", "Double"] as const;

const HELP: TerminalLine[] = [
  { text: "theme riced        load a theme" },
  { text: "accent #f472b6     also: background, text, success, warning" },
  { text: "border double      or square, rounded" },
  { text: "symbol >           change the prompt symbol" },
  { text: "status off         hide the status line" },
  { text: "clear              empty the screen" },
];

export const GIT_STATUS: TerminalLine[] = [
  { text: "On branch main", tone: "ok" },
  { text: "3 files changed", tone: "warn" },
];

const warn = (text: string): TerminalReply => ({ lines: [{ text, tone: "warn" }] });
const done = (text: string, set: Partial<TerminalLook>): TerminalReply => ({
  lines: [{ text, tone: "ok" }],
  set,
});

export function runCommand(
  input: string,
  themes: Record<string, Partial<TerminalLook>>,
): TerminalReply {
  const [name = "", ...rest] = input.trim().split(/\s+/);
  const command = name.toLowerCase();
  const value = rest.join(" ").toLowerCase();

  if (!command) return { lines: [] };
  if (command === "help") return { lines: HELP };
  if (command === "clear") return { lines: [], clear: true };
  if (command === "git" && value === "status") return { lines: GIT_STATUS };

  if (command === "theme") {
    const theme = Object.keys(themes).find((key) => key.toLowerCase() === value);
    return theme
      ? done(`Theme set to ${theme}.`, themes[theme])
      : warn(`Themes: ${Object.keys(themes).join(", ").toLowerCase()}.`);
  }
  if (Object.hasOwn(COLOR_COMMANDS, command)) {
    if (!/^#[0-9a-f]{6}$/.test(value)) return warn(`Add a color, like ${command} #f472b6.`);
    const key = COLOR_COMMANDS[command as keyof typeof COLOR_COMMANDS];
    return done(`${name} is now ${value}.`, { [key]: value });
  }
  if (command === "border") {
    const border = BORDERS.find((option) => option.toLowerCase() === value);
    return border ? done(`Border is now ${value}.`, { border }) : warn("Borders: square, rounded, double.");
  }
  if (command === "symbol") {
    const symbol = rest.join(" ").slice(0, 3);
    return symbol ? done(`Prompt symbol is now ${symbol}`, { symbol }) : warn("Add a symbol, like symbol >");
  }
  if (command === "status" && (value === "on" || value === "off")) {
    return done(`Status line is ${value}.`, { status: value === "on" });
  }
  return warn(`${name}: command not found. Try help.`);
}

// All four colors are used for text, so the weakest one decides.
export function weakestColor(look: Pick<TerminalLook, "bg" | "fg" | "accent" | "ok" | "warn">) {
  const colors = { text: look.fg, accent: look.accent, success: look.ok, warning: look.warn };
  const ranked = Object.entries(colors)
    .map(([name, hex]) => ({ name, ratio: contrast(hexToRgb(hex), hexToRgb(look.bg)) }))
    .sort((a, b) => a.ratio - b.ratio);
  return ranked[0];
}
