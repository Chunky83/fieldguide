import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { STORAGE_KEY, useThemeMode } from "@/hooks/useThemeMode";

const pages = import.meta.glob<string>("/index.html", { query: "?raw", import: "default", eager: true });
// The one script of the page that runs before the app does.
const early = /<script>([\s\S]*?)<\/script>/.exec(pages["/index.html"])?.[1] ?? "";
const styles = import.meta.glob<string>("/src/index.css", { query: "?raw", import: "default", eager: true });
const root = document.documentElement;

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  root.className = "";
  root.dataset.mode = "light";
  Reflect.deleteProperty(root, "offsetHeight");
});

it("colors the page dark before the app starts, from the place where the app saves the theme", () => {
  expect(early).toContain(`"${STORAGE_KEY}"`);
  window.localStorage.setItem(STORAGE_KEY, "dark");
  new Function(early)();
  expect(root.classList.contains("dark")).toBe(true);
  expect(root.dataset.mode).toBe("dark");
});

it("paints the first dark frame in the color that the stylesheet gives the page", () => {
  const canvas = /\[data-mode="dark"\] \{[^}]*--fg-canvas: (#\w+);/.exec(styles["/src/index.css"])?.[1];
  const first = /html\.dark \{ background: (#\w+); \}/.exec(pages["/index.html"])?.[1];
  expect(canvas).toMatch(/^#[0-9a-f]{6}$/);
  expect(first, "the background of html.dark in index.html").toBe(canvas);
});

it("leaves the page light with nothing saved, and in a browser that blocks site data", () => {
  new Function(early)();
  expect(root.classList.contains("dark")).toBe(false);

  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("The operation is insecure.", "SecurityError");
  });
  expect(() => new Function(early)()).not.toThrow();
  expect(root.classList.contains("dark")).toBe(false);
  expect(root.dataset.mode).toBe("light");
});

it("changes the theme with nothing fading, and leaves no trace of how", () => {
  const taken: string[] = [];
  Object.defineProperty(root, "offsetHeight", { configurable: true, get: () => taken.push(root.className) });
  const { result } = renderHook(() => useThemeMode());
  expect(result.current.mode).toBe("light");
  act(() => result.current.toggle());

  expect(taken.at(-1)?.split(" ").sort()).toEqual(["dark", "fg-still"]);
  expect(root.className).toBe("dark");
  expect(window.localStorage.getItem(STORAGE_KEY)).toBe("dark");
  act(() => result.current.toggle());
  expect(taken.at(-1)).toBe("fg-still");
  expect(root.className).toBe("");
});
