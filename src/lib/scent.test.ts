import { describe, expect, it } from "vitest";
import {
  follow,
  goBack,
  isFound,
  judge,
  markWords,
  pointsTo,
  SECTIONS,
  SHORTEST,
  START,
  tellTrail,
  wayTo,
  type Goal,
  type Naming,
  type Place,
} from "@/lib/scent";

const GOALS: readonly Goal[] = ["Send shoes back", "Find a late parcel", "Clean muddy shoes"];
const NAMINGS: readonly Naming[] = ["Clear", "Vague", "Clever"];
const lists: readonly (readonly Place[])[] = [SECTIONS, ...SECTIONS.map(({ pages }) => pages)];

const helping = (text: string, goal: Goal) => markWords(text, goal).filter(({ helps }) => helps).length;

describe("the names of the links", () => {
  it("point to the right section and to no other when they are clear", () => {
    for (const goal of GOALS) {
      const { section } = wayTo(goal);
      for (const words of [(place: Place) => place.names.Clear, (place: Place) => place.line]) {
        const pointing = SECTIONS.filter((place) => pointsTo(words(place), goal));
        expect(pointing.map(({ id }) => id), goal).toEqual([section.id]);
      }
    }
  });

  it("point most of all to the right page of that section", () => {
    for (const goal of GOALS) {
      const { section, page } = wayTo(goal);
      const right = helping(page.names.Clear, goal);
      for (const other of section.pages.filter(({ id }) => id !== page.id)) {
        expect(helping(other.names.Clear, goal), other.names.Clear).toBeLessThan(right);
      }
    }
  });

  it("point nowhere when they are vague or funny", () => {
    for (const goal of GOALS) {
      for (const { names } of lists.flat()) {
        expect(pointsTo(names.Vague, goal), names.Vague).toBe(false);
        expect(pointsTo(names.Clever, goal), names.Clever).toBe(false);
      }
    }
  });

  it("differ from each other within one list", () => {
    for (const list of lists) {
      for (const naming of NAMINGS) expect(new Set(list.map(({ names }) => names[naming])).size).toBe(list.length);
    }
  });

  it("read the same with their words marked", () => {
    for (const { names, line } of lists.flat()) {
      for (const text of [...Object.values(names), line]) {
        expect(markWords(text, "Find a late parcel").map((piece) => piece.text).join("")).toBe(text);
      }
    }
  });
});

describe("a visitor's trail", () => {
  it("takes two clicks at best", () => {
    for (const goal of GOALS) {
      const { section, page } = wayTo(goal);
      const there = [section.id, page.id].reduce((trail, id) => follow(trail, id, goal), START);
      expect(there.clicks).toEqual(["right", "right"]);
      expect(there.clicks).toHaveLength(SHORTEST);
      expect(isFound(there, goal)).toBe(true);
      expect(tellTrail(there, goal)).toBe("Found with 2 clicks, the shortest way");
    }
  });

  it("counts each wrong link, and the way back from it", () => {
    const goal: Goal = "Send shoes back";
    const lost = follow(START, "care", goal);
    expect(tellTrail(lost, goal)).toBe("1 click so far");
    const wrongPage = follow(lost, "mud", goal);
    expect(isFound(wrongPage, goal)).toBe(false);
    const list = goBack(wrongPage);
    expect(list).toMatchObject({ section: "care", page: null });
    const home = goBack(list);
    expect(home).toMatchObject({ section: null, page: null });
    const found = follow(follow(home, "returns", goal), "send", goal);
    expect(found.clicks).toEqual(["wrong", "wrong", "back", "back", "right", "right"]);
    expect(tellTrail(found, goal)).toBe("Found with 6 clicks. 2 would do.");
  });
});

describe("the verdict", () => {
  it("passes names that say it, with or without a line below", () => {
    for (const goal of GOALS) {
      for (const lines of [true, false]) expect(judge({ goal, naming: "Clear", lines }).ok).toBe(true);
    }
  });

  it("does not let a good line make up for a name that says nothing", () => {
    for (const naming of ["Vague", "Clever"] as const) {
      const alone = judge({ goal: "Clean muddy shoes", naming, lines: false });
      const helped = judge({ goal: "Clean muddy shoes", naming, lines: true });
      expect([alone.ok, helped.ok]).toEqual([false, false]);
      expect(helped.text).toContain("read every line");
      expect(alone.text).not.toBe(helped.text);
    }
  });
});
