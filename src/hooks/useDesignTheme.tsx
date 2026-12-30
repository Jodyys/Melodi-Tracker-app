"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type DesignTheme = "classic" | "creso";

const STORAGE_KEY = "melodi_design_theme";

interface DesignThemeContextValue {
  theme: DesignTheme;
  isCreso: boolean;
  setTheme: (next: DesignTheme) => void;
  toggleTheme: () => void;
}

const DesignThemeContext = createContext<DesignThemeContextValue>({
  theme: "classic",
  isCreso: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

export function DesignThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<DesignTheme>("classic");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "creso" || saved === "classic") {
        setThemeState(saved);
        document.documentElement.setAttribute("data-design-theme", saved);
      } else {
        document.documentElement.setAttribute("data-design-theme", "classic");
      }
    } catch {
      document.documentElement.setAttribute("data-design-theme", "classic");
    }
  }, []);

  const setTheme = (next: DesignTheme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-design-theme", next);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "classic" ? "creso" : "classic");
  };

  return (
    <DesignThemeContext.Provider
      value={{
        theme,
        isCreso: theme === "creso",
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
