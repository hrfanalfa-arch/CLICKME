"use client";

import { Moon, Sun, Languages } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";

export function NavControls() {
  const { lang, toggle } = useLanguage();
  const { dark, toggle: toggleTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggle}
        title={lang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
        className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
      >
        <Languages size={13} /> {lang === "id" ? "EN" : "ID"}
      </button>
      <button
        onClick={toggleTheme}
        title={dark ? "Light mode" : "Dark mode"}
        className="rounded-full border border-stone-200 bg-white p-2 text-stone-600 hover:bg-stone-50"
      >
        {dark ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </div>
  );
}
