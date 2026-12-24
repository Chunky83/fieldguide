import { describe, expect, it } from "vitest";
import {
  EMPTY_CAUSES,
  EMPTY_TONES,
  emptyParts,
  emptyPrompt,
  emptyScreen,
  shuffleEmpty,
  type EmptySettings,
} from "@/lib/emptyState";
import { promptText, type Live } from "@/lib/params";

const START: EmptySettings = { cause: "First use", art: true, explain: true, action: true, tone: "Plain" };
const BOTH = [true, false];
const every = EMPTY_CAUSES.flatMap((cause) =>
  EMPTY_TONES.flatMap((tone) =>
    BOTH.flatMap((art) =>
      BOTH.flatMap((explain) => BOTH.map((action): EmptySettings => ({ cause, tone, art, explain, action }))),
    ),
  ),
);
const text = (settings: Partial<EmptySettings>) => promptText(emptyPrompt({ ...START, ...settings }));

const marks = (settings: Partial<EmptySettings>) =>
  emptyParts({ ...START, ...settings }).map((part) => part.ok);

describe("empty state", () => {
  it("leaves just “No data” when the picture, the line and the button are all off", () => {
    const bare = emptyScreen({ ...START, art: false, explain: false, action: false });
    expect(bare).toMatchObject({ headline: "No data", line: null, next: null });
    expect(marks({ art: false, explain: false, action: false })).toEqual([false, false, false]);
  });

  it("has no button once everything is done, and counts that as a next step", () => {
    expect(emptyScreen({ ...START, cause: "All done" }).next).toBeNull();
    expect(marks({ cause: "All done" })).toEqual([true, true, true]);
  });

  it("changes nothing with the button switch once everything is done", () => {
    for (const settings of every.filter(({ cause }) => cause === "All done")) {
      const other = { ...settings, action: !settings.action };
      expect(emptyScreen(other)).toEqual(emptyScreen(settings));
      expect(emptyPrompt(other)).toEqual(emptyPrompt(settings));
    }
  });

  it("lets each switch take away its own part and no other", () => {
    expect(marks({ art: false })).toEqual([true, true, true]);
    expect(marks({ explain: false })).toEqual([true, false, true]);
    expect(marks({ action: false })).toEqual([true, true, false]);
    for (const settings of every) {
      const { cause, art, explain, action } = settings;
      const { line, next, ...screen } = emptyScreen(settings);
      const button = action && cause !== "All done";
      const bare = !art && !explain && !button;
      expect(screen).toMatchObject({ art, bare });
      expect([line !== null, next !== null]).toEqual([explain, button]);
      expect(marks(settings)).toEqual([!bare, explain, cause === "All done" ? !bare : button]);
    }
  });

  it("fills the list behind every button", () => {
    for (const settings of every) expect(emptyScreen(settings).next?.items).not.toEqual([]);
  });

  it("shuffles every setting, but leaves the button alone once everything is done", () => {
    expect(shuffleEmpty(() => 0)).toEqual({ ...START });
    expect(shuffleEmpty(() => 0.5)).toEqual({
      cause: "No results",
      art: false,
      explain: false,
      action: false,
      tone: "Friendly",
    });
    expect(shuffleEmpty(() => 0.9)).toEqual({
      cause: "All done",
      art: false,
      explain: false,
      tone: "Friendly",
    });
  });

  it("writes the whole prompt for the start values", () => {
    expect(text({})).toBe(
      "Design the empty state for a first-time user: a headline that says nothing has been created yet, " +
        "a small line illustration, one line that says what will appear here, " +
        "and one primary button for the next step (“New project”). " +
        "Write it in a plain voice, in sentence case with no exclamation marks. " +
        "Center it in the empty area, and never show it while the data is still loading.",
    );
  });

  it("writes the whole prompt for a bare screen", () => {
    expect(text({ art: false, explain: false, action: false })).toBe(
      "Design the empty state for a first-time user: only the words “No data”, " +
        "with no illustration, no explanation and no button. " +
        "Write it in a plain voice, in sentence case with no exclamation marks. " +
        "Center it in the empty area, and never show it while the data is still loading.",
    );
  });

  it("gives the right reason for a missing button", () => {
    const off = text({ action: false });
    expect(off).toContain("Do not add a button.");
    expect(off).not.toContain("nothing left to do");
    const done = text({ cause: "All done" });
    expect(done).toContain("Leave out the button, because there is nothing left to do.");
    expect(done).not.toContain("Do not add a button.");
  });

  it("highlights only the words that follow a control", () => {
    const lit = (prompt: Live) => prompt.filter((part) => part.live).map((part) => part.text);
    for (const settings of every) expect(lit(emptyPrompt(settings)).join(" ")).not.toContain("Center it");
  });

  it("names a button in the prompt only when the picture has one", () => {
    for (const settings of every) {
      const { next } = emptyScreen(settings);
      const prompt = promptText(emptyPrompt(settings));
      expect(prompt.includes("primary button")).toBe(next !== null);
      if (next) expect(prompt).toContain(`“${next.button}”`);
      expect(prompt).not.toMatch(/ {2}|\.\.|: ,|undefined|null|false/);
    }
  });

  it("keeps exclamation marks out of the plain voice", () => {
    for (const settings of every) {
      const { headline, line } = emptyScreen(settings);
      if (settings.tone === "Plain") expect(`${headline} ${line ?? ""}`).not.toContain("!");
    }
  });
});
