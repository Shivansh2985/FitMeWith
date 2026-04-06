"use client";

import * as React from "react";

export type AppThemeId = "nebula" | "aurora" | "ember" | "moss";

const STORAGE_KEY = "fitwithme-theme";

export const APP_THEMES: {
  id: AppThemeId;
  label: string;
  description: string;
}[] = [
  { id: "nebula", label: "Nebula", description: "Violet & cyan glow" },
  { id: "aurora", label: "Aurora", description: "Teal & mint breeze" },
  { id: "ember", label: "Ember", description: "Warm coral energy" },
  { id: "moss", label: "Moss", description: "Forest & lime vitality" },
];

export function getStoredTheme(): AppThemeId {
  if (typeof window === "undefined") return "nebula";
  const v = localStorage.getItem(STORAGE_KEY) as AppThemeId | null;
  if (v && APP_THEMES.some((t) => t.id === v)) return v;
  return "nebula";
}

type ThemeCtx = {
  theme: AppThemeId;
  setTheme: (t: AppThemeId) => void;
};

const AppThemeContext = React.createContext<ThemeCtx | null>(null);

export function AppThemeProvider({
  children,
  initialTheme,
}: {
  children: React.ReactNode;
  initialTheme?: AppThemeId;
}) {
  const [theme, setThemeState] = React.useState<AppThemeId>(
    initialTheme ?? "nebula"
  );

  React.useEffect(() => {
    const stored = getStoredTheme();
    const t = initialTheme ?? stored;
    document.documentElement.setAttribute("data-app-theme", t);
    setThemeState(t);
  }, [initialTheme]);

  const setTheme = React.useCallback((t: AppThemeId) => {
    document.documentElement.setAttribute("data-app-theme", t);
    localStorage.setItem(STORAGE_KEY, t);
    setThemeState(t);
    void fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appTheme: t }),
    }).catch(() => {});
  }, []);

  return (
    <AppThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const c = React.useContext(AppThemeContext);
  if (!c) throw new Error("useAppTheme must be used within AppThemeProvider");
  return c;
}
