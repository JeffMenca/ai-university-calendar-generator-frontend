"use client";

import { useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

function subscribeThemeChange(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handler = () => onStoreChange();
  window.addEventListener("themechange", handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener("themechange", handler);
    window.removeEventListener("storage", handler);
  };
}

function getThemeSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return document.documentElement.classList.contains("dark");
}

export function ThemeToggle({ className }: { className?: string }) {
  const isDark = useSyncExternalStore(
    subscribeThemeChange,
    getThemeSnapshot,
    () => false,
  );

  function toggle() {
    const next = !isDark;
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }

    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className={cn(
        "flex items-center justify-center w-8 h-8 border-2 border-white/30",
        "text-white/60 hover:text-white hover:border-white/60",
        "transition-colors duration-150",
        "focus:outline-none focus:ring-2 focus:ring-[#EA580C]/50",
        className,
      )}
    >
      {isDark ? (
        <Sun size={14} strokeWidth={2.5} />
      ) : (
        <Moon size={14} strokeWidth={2.5} />
      )}
    </button>
  );
}
