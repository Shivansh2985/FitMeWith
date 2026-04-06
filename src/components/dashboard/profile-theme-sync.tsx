"use client";

import { useEffect } from "react";
import { APP_THEMES, useAppTheme } from "@/components/providers/app-theme";

export function ProfileThemeSync() {
  const { setTheme } = useAppTheme();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((r) => r.json())
      .then((p: { appTheme?: string }) => {
        if (cancelled || !p.appTheme) return;
        if (APP_THEMES.some((t) => t.id === p.appTheme)) {
          setTheme(p.appTheme as (typeof APP_THEMES)[number]["id"]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [setTheme]);

  return null;
}
