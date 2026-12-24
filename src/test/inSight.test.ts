import { afterEach, describe, expect, it } from "vitest";
import { wholeInSight } from "@/lib/inSight";

// jsdom lays nothing out, so every box gets its place by hand.
function place(node: HTMLElement, top: number, height: number) {
  node.getBoundingClientRect = () => new DOMRect(0, top, 200, height);
  Object.defineProperty(node, "clientHeight", { value: height, configurable: true });
  return node;
}

function nest({ scrolls }: { scrolls: boolean }) {
  const box = place(document.createElement("div"), 100, 300);
  if (scrolls) box.style.overflowY = "auto";
  const button = document.createElement("button");
  box.append(button);
  document.body.append(box);
  return button;
}

describe("whole in sight", () => {
  afterEach(() => document.body.replaceChildren());

  it("takes the window's edges", () => {
    const button = nest({ scrolls: false });
    expect(wholeInSight(place(button, 0, 30))).toBe(true);
    expect(wholeInSight(place(button, window.innerHeight - 30, 30))).toBe(true);
    expect(wholeInSight(place(button, -1, 30))).toBe(false);
    expect(wholeInSight(place(button, window.innerHeight - 29, 30))).toBe(false);
  });

  it("takes the edges of a box that scrolls around it", () => {
    const button = nest({ scrolls: true });
    expect(wholeInSight(place(button, 100, 30))).toBe(true);
    expect(wholeInSight(place(button, 370, 30))).toBe(true);
    expect(wholeInSight(place(button, 99, 30))).toBe(false);
    expect(wholeInSight(place(button, 371, 30))).toBe(false);
  });

  it("looks past a box that lets its content run over", () => {
    const button = nest({ scrolls: false });
    expect(wholeInSight(place(button, 20, 30))).toBe(true);
    expect(wholeInSight(place(button, 500, 30))).toBe(true);
  });

  it("counts a border as part of the box, not of what it shows", () => {
    const button = nest({ scrolls: true });
    Object.defineProperty(button.parentElement, "clientTop", { value: 4, configurable: true });
    expect(wholeInSight(place(button, 103, 30))).toBe(false);
    expect(wholeInSight(place(button, 104, 30))).toBe(true);
  });

  it("asks every box on the way up", () => {
    const button = nest({ scrolls: false });
    const outer = place(document.createElement("div"), 0, 150);
    outer.style.overflowY = "clip";
    outer.append(button.parentElement!);
    document.body.append(outer);
    expect(wholeInSight(place(button, 110, 30))).toBe(true);
    expect(wholeInSight(place(button, 130, 30))).toBe(false);
  });
});
