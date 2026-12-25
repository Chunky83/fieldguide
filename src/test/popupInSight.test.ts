import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePopupInSight } from "@/hooks/usePopupInSight";

// jsdom has no IntersectionObserver, so this one says what the test tells it to.
let watched: { node: Element; tell: (inSight: boolean) => void }[] = [];

class ObserverStub {
  tell: (inSight: boolean) => void;
  constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
    this.tell = (inSight) => callback([{ isIntersecting: inSight }]);
  }
  observe(node: Element) {
    watched.push({ node, tell: this.tell });
  }
  disconnect() {
    watched = watched.filter(({ tell }) => tell !== this.tell);
  }
}

// jsdom lays nothing out either, so the box is told whether it has more inside than it shows.
function openPopup({ scrolls }: { scrolls: boolean }) {
  const box = document.createElement("div");
  box.style.overflowY = "auto";
  Object.defineProperty(box, "scrollHeight", { value: scrolls ? 900 : 300 });
  Object.defineProperty(box, "clientHeight", { value: 300 });
  const button = document.createElement("button");
  button.scrollIntoView = vi.fn();
  box.append(button);
  document.body.append(box);
  const popup = renderHook(() => usePopupInSight());
  popup.result.current.button.current = button;
  act(() => popup.result.current.setOpen(true));
  return { ...popup, node: button };
}

const tell = (inSight: boolean) => act(() => watched[0].tell(inSight));

describe("a popup and its button", () => {
  beforeEach(() => {
    watched = [];
    vi.stubGlobal("IntersectionObserver", ObserverStub);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it("stays open while its button is in sight, and closes once it is not", () => {
    const { result, node } = openPopup({ scrolls: true });
    expect(watched.map((one) => one.node)).toEqual([node]);
    tell(true);
    expect(result.current.open).toBe(true);
    tell(false);
    expect(result.current.open).toBe(false);
    expect(node.scrollIntoView).not.toHaveBeenCalled();
  });

  it("brings back a button that was out of sight when the popup opened", () => {
    const { result, node } = openPopup({ scrolls: true });
    tell(false);
    expect(node.scrollIntoView).toHaveBeenCalledOnce();
    expect(result.current.open).toBe(true);
    tell(true);
    tell(false);
    expect(result.current.open).toBe(false);
  });

  it("stops watching when the popup closes, and starts again when it opens", () => {
    const { result } = openPopup({ scrolls: true });
    act(() => result.current.setOpen(false));
    expect(watched).toHaveLength(0);
    act(() => result.current.setOpen(true));
    expect(watched).toHaveLength(1);
  });

  it("stops watching when its component goes away", () => {
    const { unmount } = openPopup({ scrolls: true });
    expect(watched).toHaveLength(1);
    unmount();
    expect(watched).toHaveLength(0);
  });

  it("is left alone where the whole window scrolls", () => {
    const { result } = openPopup({ scrolls: false });
    expect(watched).toHaveLength(0);
    expect(result.current.open).toBe(true);
  });
});
