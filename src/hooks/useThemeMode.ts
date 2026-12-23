import { useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

const STORAGE_KEY = "fieldguide-theme";

// A browser that blocks site data throws on every use of its storage. The page then starts light.
function readMode(): ThemeMode {
  try {
    if (window.localStorage.getItem(STORAGE_KEY) === "dark") return "dark";
  } catch {}
  return "light";
}

export function useThemeMode() {
  const [mode, setMode] = useState<ThemeMode>(readMode);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    root.classList.toggle("dark", mode === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {}
  }, [mode]);

  return {
    mode,
    toggle: () => setMode((current) => (current === "dark" ? "light" : "dark")),
  };
}
