"use client";

import { useSyncExternalStore } from "react";

export type Theme = "warm" | "midnight";

const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === "paper-drift-theme") callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  return attr === "midnight" ? "midnight" : "warm";
}

function getServerThemeSnapshot(): Theme {
  return "warm";
}

export function usePaperDriftTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    const next: Theme = theme === "warm" ? "midnight" : "warm";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("paper-drift-theme", next);
    } catch {
      // ignore storage errors in restricted browsing modes
    }
    themeListeners.forEach((listener) => listener());
  };

  return { theme, toggleTheme };
}
