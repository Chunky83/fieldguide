import { describe, expect, it } from "vitest";
import {
  chartPercent,
  inFlight,
  isBusy,
  milliseconds,
  narrate,
  reduce,
  retryTarget,
  shown,
  START,
  type Action,
  type Todo,
} from "@/lib/optimistic";

const run = (...actions: Action[]) => actions.reduce(reduce, START);
const press = (id: number, { target = true, fails = false, itemId = "folder", delay = 1 } = {}): Action => ({
  type: "press",
  itemId,
  request: { id, target, delay, fails },
});
const answer = (request: number): Action => ({ type: "answer", request });

function view(state: Todo, id = "folder") {
  const item = state.items.find((entry) => entry.id === id)!;
  return {
    waiting: shown("waiting", item),
    optimistic: shown("optimistic", item),
    busy: isBusy(item),
    retry: retryTarget(item),
  };
}

describe("optimistic update", () => {
  it("changes the optimistic list at once, and the other one only when the server answers", () => {
    expect(view(run(press(1)))).toEqual({ waiting: false, optimistic: true, busy: true, retry: null });
    const saved = run(press(1), answer(1));
    expect(view(saved)).toEqual({ waiting: true, optimistic: true, busy: false, retry: null });
    expect(narrate(saved)).toContain("said yes");
  });

  it("puts the old value back when the server says no, and offers what was refused again", () => {
    const state = run(press(1, { fails: true }), answer(1));
    expect(view(state)).toEqual({ waiting: false, optimistic: false, busy: false, retry: true });
    expect(narrate(state)).toContain("took the change back");
    expect(view(reduce(state, press(2))).retry).toBeNull();
  });

  it("keeps a checked item checked when the server refuses to uncheck it", () => {
    const state = run(press(1, { itemId: "plants", target: false, fails: true }), answer(1));
    expect(view(state, "plants")).toEqual({ waiting: true, optimistic: true, busy: false, retry: false });
  });

  it("takes a second press at once, and both lists end on the newest one", () => {
    const twice = run(press(1), press(2, { target: false }));
    expect(view(twice)).toMatchObject({ optimistic: false, busy: true });
    expect(narrate(twice)).toContain("stays busy");

    const first = reduce(twice, answer(1));
    expect(view(first)).toMatchObject({ optimistic: false, busy: true });
    expect(narrate(first)).toBe(narrate(twice));
    const both = reduce(first, answer(2));
    expect(view(both)).toEqual({ waiting: false, optimistic: false, busy: false, retry: null });
  });

  it("goes back to what the server agreed to in between, when only the newest request fails", () => {
    const state = run(press(1), press(2, { target: false, fails: true }), answer(1), answer(2));
    expect(view(state)).toEqual({ waiting: true, optimistic: true, busy: false, retry: false });
    expect(narrate(state)).toContain("took the change back");
  });

  it("offers no second try when the item already is as it was last asked to be", () => {
    const state = run(press(1, { fails: true }), press(2, { target: false, fails: true }), answer(1), answer(2));
    expect(view(state)).toEqual({ waiting: false, optimistic: false, busy: false, retry: null });
    expect(narrate(state)).toContain("already is the way");
  });

  it("offers no second try for an older press when both are refused, the newest one first", () => {
    const state = run(press(1, { fails: true }), press(2, { target: false, fails: true }), answer(2), answer(1));
    expect(view(state)).toEqual({ waiting: false, optimistic: false, busy: false, retry: null });
    expect(narrate(state)).toContain("already is the way");
  });

  it("does not let a late answer undo a newer one", () => {
    const state = run(press(1), press(2, { target: false }), answer(2));
    expect(view(state)).toEqual({ waiting: false, optimistic: false, busy: false, retry: null });
    expect(reduce(state, answer(1))).toBe(state);
  });

  it("falls back to the older request when the newest one is refused first", () => {
    const state = run(press(1), press(2, { target: false, fails: true }), answer(2));
    expect(view(state)).toEqual({ waiting: false, optimistic: true, busy: true, retry: null });
    expect(view(reduce(state, answer(1)))).toEqual({ waiting: true, optimistic: true, busy: false, retry: false });
  });

  it("keeps the requests of different items apart", () => {
    const state = run(press(1), press(2, { itemId: "photos" }), answer(2));
    expect(view(state, "photos")).toMatchObject({ waiting: true, busy: false });
    expect(view(state)).toMatchObject({ waiting: false, busy: true });
  });

  it("knows the last press, with the delay it was made with, until its answer comes", () => {
    const state = run(press(1), press(2, { itemId: "photos", delay: 3 }));
    expect(inFlight(state)).toMatchObject({ id: 2, delay: 3 });
    expect(inFlight(reduce(state, answer(1)))).toMatchObject({ id: 2 });
    expect(inFlight(reduce(state, answer(2)))).toBeNull();
  });

  it("ignores a press on an item it does not have, and an answer nobody waits for", () => {
    expect(run(press(1, { itemId: "nothing" }))).toBe(START);
    expect(run(answer(9))).toBe(START);
  });

  it("draws the slowest server inside the chart, and names times in milliseconds", () => {
    expect(chartPercent(0)).toBe(0);
    expect(chartPercent(3)).toBeLessThan(90);
    expect(milliseconds(1.2)).toBe("1200 ms");
    expect(milliseconds(0)).toBe("0 ms");
  });
});
