"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MaterialIcon } from "./material-icon";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <button
        aria-label="Toggle theme"
        className="w-9 h-9 rounded-full grid place-items-center text-on-surface-variant"
      >
        <MaterialIcon icon="dark_mode" size={20} />
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "w-9 h-9 rounded-full grid place-items-center transition-colors",
        "text-on-surface-variant hover:text-primary hover:bg-surface-container"
      )}
    >
      <MaterialIcon icon={isDark ? "light_mode" : "dark_mode"} size={20} />
    </button>
  );
}
