"use client";

import { useEffect, useState } from "react";

export type Theme = "dark" | "light";

function apply(theme: Theme) {
  document.documentElement.dataset.bunqTheme = theme;
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    apply(theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/account/theme", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { theme?: Theme }) => {
        if (!cancelled && (data.theme === "light" || data.theme === "dark")) {
          setTheme(data.theme);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.bunqTheme;
    };
  }, []);

  function toggle() {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      void fetch("/api/account/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next }),
      }).catch(() => {});
      return next;
    });
  }

  return { theme, toggle };
}
