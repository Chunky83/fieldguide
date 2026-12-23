import { describe, expect, it } from "vitest";
import { runCommand, weakestColor } from "@/lib/terminal";

const THEMES = { Riced: { bg: "#0b1220" }, "Low Light": { bg: "#111111" } };
const run = (input: string) => runCommand(input, THEMES);

describe("terminal", () => {
  it.each([
    ["accent #F472B6", { accent: "#f472b6" }],
    ["background #000000", { bg: "#000000" }],
    ["text #ffffff", { fg: "#ffffff" }],
    ["success #00ff00", { ok: "#00ff00" }],
    ["warning #ff0000", { warn: "#ff0000" }],
    ["border double", { border: "Double" }],
    ["symbol >", { symbol: ">" }],
    ["symbol >>>>>", { symbol: ">>>" }],
    ["status off", { status: false }],
    ["  STATUS   on ", { status: true }],
    ["theme riced", { bg: "#0b1220" }],
    ["theme low light", { bg: "#111111" }],
  ])("%s", (input, change) => {
    expect(run(input).set).toEqual(change);
  });

  it.each(["accent pink", "accent", "accent #fff", "border wavy", "symbol", "status", "theme nope", "sudo", "constructor"])(
    "changes nothing for %s and says what went wrong",
    (input) => {
      const reply = run(input);
      expect(reply.set).toBeUndefined();
      expect(reply.lines).toHaveLength(1);
      expect(reply.lines[0].tone).toBe("warn");
    },
  );

  it("prints help and git status, clears, and ignores an empty line", () => {
    expect(run("help").lines.length).toBeGreaterThan(3);
    expect(run("git status").lines[0].text).toBe("On branch main");
    expect(run("clear")).toEqual({ lines: [], clear: true });
    expect(run("   ")).toEqual({ lines: [] });
  });

  it("offers only commands that work in its help", () => {
    for (const { text } of run("help").lines) {
      const command = text.split(/ {2,}/)[0];
      const reply = run(command);
      expect(reply.clear || reply.set, command).toBeTruthy();
    }
  });

  it("finds the color that is hardest to read", () => {
    const look = { bg: "#000000", fg: "#ffffff", accent: "#333333", ok: "#00ff00", warn: "#ffff00" };
    const weakest = weakestColor(look);
    expect(weakest.name).toBe("accent");
    expect(weakest.ratio).toBeCloseTo(1.66, 1);
  });
});
