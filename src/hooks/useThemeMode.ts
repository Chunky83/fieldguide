import { useEffect, useState } from "react";

export type ThemeMode = "paper" | "table";

const STORAGE_KEY = "fieldguide-mode";

function readMode(): ThemeMode {
  if (typeof window === "undefined") return "paper";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "table" ? "table" : "paper";
}

export function useThemeMode() {
  const [mode, setMode] = useState<ThemeMode>(readMode);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    root.classList.toggle("dark", mode === "table");
    window.localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  return {
    mode,
    toggle: () => setMode((current) => (current === "paper" ? "table" : "paper")),
  };
}
