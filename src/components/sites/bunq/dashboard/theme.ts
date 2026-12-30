"use client";

import { useEffect, useState } from "react";

export type Theme = "dark" | "light";
const KEY = "bunq-theme";

function apply(theme: Theme) {
  document.documentElement.dataset.bunqTheme = theme;
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window !== "undefined" ? ((localStorage.getItem(KEY) as Theme | null) ?? "dark") : "dark",
  );

  useEffect(() => {
    apply(theme);
    return () => {
      // Leave the page theme clean when unmounting the dashboard.
      delete document.documentElement.dataset.bunqTheme;
    };
  }, [theme]);

  function toggle() {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      localStorage.setItem(KEY, next);
      return next;
    });
  }

  return { theme, toggle };
}
