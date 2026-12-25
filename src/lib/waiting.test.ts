import { describe, expect, it } from "vitest";
import {
  FLIGHTS,
  isRunning,
  judge,
  lookAt,
  narrate,
  silent,
  stretches,
  tellLane,
  type Search,
  type Sign,
  type WaitSettings,
} from "@/lib/waiting";

const SIGNS: readonly Sign[] = ["Nothing", "Spinner", "Progress bar", "Skeleton"];
const talking: WaitSettings = { seconds: 4, answers: true, sign: "Skeleton", pieces: true };

const every = [0.4, 1, 4, 12].flatMap((seconds) =>
  SIGNS.flatMap((sign) =>
    [true, false].flatMap((answers) => [true, false].map((pieces) => ({ seconds, answers, sign, pieces }))),
  ),
);

describe("a search that takes a while", () => {
  it("shows nothing before the first press", () => {
    expect(lookAt(talking, null)).toEqual({ busy: false, sign: "Nothing", answered: 0, flights: [] });
  });

  it("is over at the same moment, whatever it shows meanwhile", () => {
    for (const settings of every) {
      const { seconds } = settings;
      for (const side of [settings, silent(settings)]) {
        expect(lookAt(side, seconds - 0.01).answered).toBe(FLIGHTS.length - 1);
        expect(lookAt(side, seconds)).toEqual({
          busy: false,
          sign: "Nothing",
          answered: FLIGHTS.length,
          flights: FLIGHTS,
        });
      }
    }
  });

  it("brings each flight as its airline answers, or all of them at the end", () => {
    const seen = (settings: WaitSettings) => [0, 1, 1.8, 2.8, 3.9, 4].map((at) => lookAt(settings, at).flights.length);
    expect(seen(talking)).toEqual([0, 1, 2, 3, 3, 4]);
    expect(seen({ ...talking, pieces: false })).toEqual([0, 0, 0, 0, 0, 4]);
    expect(lookAt({ ...talking, pieces: false }, 1.8).answered).toBe(2);
  });

  it("leaves out every kindness on the silent side, and only those", () => {
    expect(silent(talking)).toEqual({ seconds: 4, answers: false, sign: "Nothing", pieces: false });
  });
});

describe("the chart of the wait", () => {
  it("shows for every moment what the search shows then", () => {
    for (const settings of every) {
      const parts = stretches(settings);
      expect(parts[0].from).toBe(0);
      expect(parts.at(-1)!.to).toBe(settings.seconds);
      parts.slice(1).forEach((part, i) => expect(part.from).toBe(parts[i].to));
      for (const { look, from, to, flights } of parts) {
        const shown = lookAt(settings, (from + to) / 2);
        expect(shown.flights).toHaveLength(flights);
        const expected = shown.flights.length > 0 ? "flights" : shown.sign === "Nothing" ? "blank" : "sign";
        expect(look, JSON.stringify(settings)).toBe(expected);
      }
    }
  });

  it("tells when the first flight comes, and when the last", () => {
    const flights = "the first flight comes after 1.0 s, the last after 4.0 s.";
    expect(tellLane(talking)).toBe(`The button answers at once, ${flights}`);
    expect(tellLane({ ...talking, answers: false })).toBe(`Gray shapes show at once, ${flights}`);
    expect(tellLane({ ...silent(talking), pieces: true })).toBe(`It says nothing at first, ${flights}`);
    expect(tellLane({ ...talking, pieces: false })).toBe("The button answers at once, and every flight comes after 4.0 s.");
    expect(tellLane(silent(talking))).toBe("Nothing at all for 4.0 s, then every flight.");
  });
});

describe("the verdict", () => {
  const ok = (settings: Partial<WaitSettings>) => judge({ ...talking, ...settings }).ok;

  it("wants an answer within a second, from the button or from the page", () => {
    expect(judge(silent(talking)).text).toMatch(/^For 4\.0 s nothing shows that the press worked/);
    expect(ok({ answers: false, sign: "Nothing", pieces: true })).toBe(true);
    expect(ok({ answers: false, sign: "Nothing", pieces: true, seconds: 8 })).toBe(false);
    expect(ok({ answers: false, sign: "Spinner", pieces: false })).toBe(true);
  });

  it("wants something new to happen after that answer", () => {
    expect(ok({ sign: "Nothing", pieces: false })).toBe(false);
  });

  it("only says that something new keeps happening when it does", () => {
    const says = (settings: Partial<WaitSettings>) => judge({ ...talking, ...settings }).text.includes("something new");
    for (const sign of ["Spinner", "Skeleton"] as const) {
      expect(says({ sign, pieces: false })).toBe(false);
      expect(says({ sign, pieces: true })).toBe(true);
    }
    expect(says({ sign: "Progress bar", pieces: false })).toBe(true);
  });

  it("wants a real measure once the wait is longer than ten seconds", () => {
    const long = { seconds: 12, pieces: false };
    expect(ok({ ...long, sign: "Spinner" })).toBe(false);
    expect(ok({ ...long, sign: "Progress bar" })).toBe(true);
    expect(ok({ ...long, sign: "Spinner", pieces: true })).toBe(true);
  });

  it("wants no sign at all for a wait shorter than a second", () => {
    expect(ok({ seconds: 0.6, sign: "Nothing" })).toBe(true);
    expect(ok({ seconds: 0.6, sign: "Nothing", answers: false })).toBe(false);
    for (const sign of SIGNS.slice(1)) expect(ok({ seconds: 0.6, sign })).toBe(false);
  });
});

describe("the line below the two searches", () => {
  const at = (passed: number, again = false): Search => ({ seconds: talking.seconds, passed, again });

  it("follows the search from the first press to the last flight", () => {
    expect(narrate(null, null)).toContain("Press either button");
    expect(narrate(at(0.2), null)).toBe("Both are searching now, for 4.0 s.");
    expect(narrate(at(0.9, true), null)).toBe("It was already searching. It just never said so.");
    expect(narrate(at(4), null)).toBe("Both were done after 4.0 s. Which wait felt shorter?");
  });

  it("says how much earlier a pick was possible", () => {
    expect(narrate(at(1.5), { airline: "Northline", early: 2.5 })).toBe(
      "You picked Northline. The silent side stayed empty for another 2.5 s.",
    );
    expect(narrate(at(4), { airline: "Blue Kite", early: 0 })).toBe("You picked Blue Kite.");
  });

  it("is running from the press until the last flight is there", () => {
    expect([null, at(0), at(3.9), at(4)].map(isRunning)).toEqual([false, true, true, false]);
  });
});
