"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

type ThemeContextValue = {
  dark: boolean;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let initial = false;
    try {
      const saved = localStorage.getItem("clickme-theme");
      if (saved === "dark") initial = true;
      else if (saved === "light") initial = false;
      else initial = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      initial = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    setDark(initial);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("clickme-theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  const toggle = useCallback(() => setDark(d => !d), []);

  return <ThemeContext.Provider value={{ dark, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme harus dipakai di dalam ThemeProvider");
  return ctx;
}
