import { useLayoutEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

// index.html reads the same key, to color the page before the app starts.
export const STORAGE_KEY = "fieldguide-theme";

// A browser that blocks site data throws on every use of its storage. The page then starts light.
function readMode(): ThemeMode {
  try {
    if (window.localStorage.getItem(STORAGE_KEY) === "dark") return "dark";
  } catch {}
  return "light";
}

export function useThemeMode() {
  const [mode, setMode] = useState<ThemeMode>(readMode);

  // Before the browser paints, and with nothing fading: a control half way between two themes
  // shows the words of one on the chip of the other.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("fg-still");
    root.dataset.mode = mode;
    root.classList.toggle("dark", mode === "dark");
    // Reading a size makes the browser take in the new colors now, while nothing may fade.
    void root.offsetHeight;
    root.classList.remove("fg-still");
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {}
  }, [mode]);

  return {
    mode,
    toggle: () => setMode((current) => (current === "dark" ? "light" : "dark")),
  };
}
