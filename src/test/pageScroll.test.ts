import { afterEach, describe, expect, it, vi } from "vitest";
import { jump, keepsKey, keyDistance, ownScroller } from "@/lib/pageScroll";

function make(html: string) {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
}

// jsdom lays nothing out, so each box is told what it holds and what it shows.
function sized(node: Element, scrollHeight: number, clientHeight: number) {
  Object.defineProperty(node, "scrollHeight", { value: scrollHeight, configurable: true });
  Object.defineProperty(node, "clientHeight", { value: clientHeight, configurable: true });
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  Reflect.deleteProperty(document.body, "scrollHeight");
  Reflect.deleteProperty(document.body, "clientHeight");
});

describe("the box that scrolls a node", () => {
  it("is the nearest one with more inside than it shows", () => {
    const outer = make(
      '<div style="overflow-y: auto"><ul style="overflow-y: scroll"><li><a href="#">x</a></li></ul></div>',
    );
    const list = outer.querySelector("ul")!;
    const link = outer.querySelector("a")!;
    sized(outer, 900, 300);
    sized(list, 300, 300);
    expect(ownScroller(link)).toBe(outer);
    sized(list, 600, 300);
    expect(ownScroller(link)).toBe(list);
    expect(ownScroller(list)).toBe(list);
  });

  it("is no box that lets its content run over, and never the body", () => {
    const box = make("<div><p>x</p></div>");
    sized(box, 900, 300);
    document.body.style.overflowY = "auto";
    sized(document.body, 900, 300);
    expect(ownScroller(box.querySelector("p")!)).toBeNull();
  });
});

describe("a key that the control in focus needs for itself", () => {
  it.each([
    ['<input type="text">', " ", true],
    ['<input type="text">', "Home", true],
    ['<input type="text">', "ArrowDown", true],
    ['<input type="text">', "PageDown", false],
    ['<input type="checkbox">', "PageUp", false],
    ['<input type="range">', "PageDown", true],
    ["<textarea></textarea>", "PageDown", true],
    ["<select></select>", "ArrowDown", true],
    ['<div contenteditable="true"></div>', "End", true],
    ['<div role="slider" tabindex="0"></div>', "Home", true],
    ["<button>x</button>", " ", true],
    ["<button>x</button>", "ArrowDown", false],
    ["<button>x</button>", "End", false],
    ["<button>x</button>", "PageDown", false],
    ['<button role="radio">x</button>', " ", true],
    ['<button role="radio">x</button>', "ArrowDown", true],
    ['<button role="radio">x</button>', "End", false],
    ['<a href="#">x</a>', " ", false],
    ['<a href="#">x</a>', "ArrowUp", false],
    ['<a href="#">x</a>', "Home", false],
  ])("%s with %j: %s", (html, key, kept) => {
    expect(keepsKey(make(html), key)).toBe(kept);
  });
});

describe("how far a key moves the page", () => {
  it("is a line for an arrow, and seven eighths of what shows for a page", () => {
    const box = make("<div></div>");
    sized(box, 2000, 640);
    expect(keyDistance("ArrowDown", false, box)).toBe(40);
    expect(keyDistance("ArrowUp", false, box)).toBe(-40);
    expect(keyDistance("PageDown", false, box)).toBe(560);
    expect(keyDistance("PageUp", false, box)).toBe(-560);
    expect(keyDistance(" ", false, box)).toBe(560);
    expect(keyDistance(" ", true, box)).toBe(-560);
    expect(keyDistance("End", false, box)).toBe(2000);
    expect(keyDistance("Home", false, box)).toBe(-2000);
    expect(keyDistance("a", false, box)).toBe(0);
  });

  it("leaves out what scroll padding keeps clear, and drops the fraction as Chrome does", () => {
    const box = make("<div></div>");
    sized(box, 2000, 626);
    const style = { scrollPaddingTop: "8px", scrollPaddingBottom: "8px" } as CSSStyleDeclaration;
    vi.spyOn(window, "getComputedStyle").mockReturnValue(style);
    expect(keyDistance("PageDown", false, box)).toBe(533);
    expect(keyDistance(" ", true, box)).toBe(-533);
  });

  it.each([
    [640, 600],
    [410, 370],
    [300, 262],
  ])("goes further for a page on a Mac: %i shown, %i moved", (shown, moved) => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    const box = make("<div></div>");
    sized(box, 2000, shown);
    expect(keyDistance("PageDown", false, box)).toBe(moved);
    expect(keyDistance(" ", true, box)).toBe(-moved);
    expect(keyDistance("ArrowDown", false, box)).toBe(40);
  });
});

describe("a jump", () => {
  // Four frames: one more than it holds the box for.
  async function wait() {
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  }
  function gliding() {
    const box = make("<div></div>");
    box.scrollTo = vi.fn<(to?: ScrollToOptions | number) => void>((to) => {
      box.scrollTop = (to as ScrollToOptions).top!;
    });
    return box;
  }

  it("goes there at once, and stays put when nothing moves the box", async () => {
    const box = gliding();
    jump(box, 80);
    expect(box.scrollTop).toBe(80);
    await wait();
    expect(box.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 80, behavior: "instant" });
  });

  it("puts the box back when the end of a glide moves it on", async () => {
    const box = gliding();
    jump(box, 80);
    box.scrollTop = 106;
    await wait();
    expect(box.scrollTop).toBe(80);
  });

  it("holds the box for a moment only", async () => {
    const box = gliding();
    jump(box, 80);
    await wait();
    box.scrollTop = 106;
    await wait();
    expect(box.scrollTop).toBe(106);
  });

  it("lets go once it is called off", async () => {
    const box = gliding();
    jump(box, 80)();
    box.scrollTop = 106;
    await wait();
    expect(box.scrollTop).toBe(106);
  });
});
