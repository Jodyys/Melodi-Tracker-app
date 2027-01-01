"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type DesignTheme = "classic" | "creso" | "joy";

const STORAGE_KEY = "melodi_design_theme";

interface DesignThemeContextValue {
  theme: DesignTheme;
  isCreso: boolean;
  isJoy: boolean;
  setTheme: (next: DesignTheme) => void;
  toggleTheme: () => void;
}

const DesignThemeContext = createContext<DesignThemeContextValue>({
  theme: "classic",
  isCreso: false,
  isJoy: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export function DesignThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<DesignTheme>("classic");

  const applyThemeMeta = (next: DesignTheme) => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-design-theme", next);
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      "content",
      next === "creso" ? "#FFFFFF" : next === "joy" ? "#F7F7F9" : "#EE6A5E"
    );
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "creso" || saved === "classic" || saved === "joy") {
        setThemeState(saved);
        applyThemeMeta(saved);
      } else {
        applyThemeMeta("classic");
      }
    } catch {
      applyThemeMeta("classic");
    }
  }, []);

  const setTheme = (next: DesignTheme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    applyThemeMeta(next);
  };

  const toggleTheme = () => {
    const order: DesignTheme[] = ["classic", "creso", "joy"];
    const nextIdx = (order.indexOf(theme) + 1) % order.length;
    setTheme(order[nextIdx]);
  };

  return (
    <DesignThemeContext.Provider
      value={{
        theme,
        isCreso: theme === "creso",
        isJoy: theme === "joy",
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </DesignThemeContext.Provider>
  );
}

export function useDesignTheme() {
  return useContext(DesignThemeContext);
}
