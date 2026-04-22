"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Database,
  Calendar,
  BarChart3,
  Info,
  ChevronLeft,
  ChevronRight,
  Users,
  BookOpen,
  Clock,
  TrendingUp,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
    className?: string;
  }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Administración (P1)",
    items: [
      { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
      { href: "/data", label: "Datos", icon: Database },
      { href: "/schedule", label: "Horarios", icon: Calendar },
      { href: "/reports", label: "Reportes", icon: BarChart3 },
    ],
  },
  {
    title: "Estudiante (V2)",
    items: [
      { href: "/students", label: "Estudiantes", icon: Users },
      { href: "/pensum", label: "Pensum", icon: BookOpen },
      { href: "/my-schedule", label: "Mi Horario", icon: Clock },
      { href: "/analytics", label: "Rendimiento", icon: TrendingUp },
      { href: "/notifications", label: "Notificaciones", icon: Bell },
    ],
  },
  {
    title: "Info",
    items: [{ href: "/about", label: "Acerca de", icon: Info }],
  },
];

function subscribeSidebarChange(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handler = () => onStoreChange();
  window.addEventListener("sidebarchange", handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener("sidebarchange", handler);
    window.removeEventListener("storage", handler);
  };
}

function getSidebarSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return localStorage.getItem("sidebar-collapsed") === "true";
}

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeSidebarChange,
    getSidebarSnapshot,
    () => false,
  );

  function toggle() {
    const next = !collapsed;
    localStorage.setItem("sidebar-collapsed", String(next));
    window.dispatchEvent(new Event("sidebarchange"));
  }

  return (
    <aside
      className={cn(
        "relative flex flex-col shrink-0 border-r-2 border-black bg-[#292929] min-h-screen transition-all duration-200",
        collapsed ? "w-16" : "w-72",
      )}
    >
      {/* Brand + collapse toggle */}
      <div
        className={cn(
          "h-14 flex items-center border-b-2 border-black/30",
          collapsed ? "justify-center px-2" : "px-4 justify-between",
        )}
      >
        {!collapsed && (
          <span className="text-[#EA580C] font-black text-base uppercase tracking-tight truncate">
            GENERADOR DE HORARIOS
          </span>
        )}
        <button
          onClick={toggle}
          aria-label={
            collapsed ? "Expandir barra lateral" : "Colapsar barra lateral"
          }
          className="flex items-center justify-center w-7 h-7 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-[#EA580C]/50"
        >
          {collapsed ? (
            <ChevronRight size={15} strokeWidth={2.5} />
          ) : (
            <ChevronLeft size={15} strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto">
        {NAV_SECTIONS.map((section, sectionIdx) => (
          <div key={section.title}>
            {sectionIdx > 0 && (
              <div className="my-2 border-t border-white/10" />
            )}
            {!collapsed && (
              <p className="px-3 pt-2 pb-1 text-[10px] font-black uppercase tracking-widest text-white/30">
                {section.title}
              </p>
            )}
            {section.items.map(({ href, label, icon: Icon }) => {
              const isActive =
                pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex items-center gap-3 py-2.5 text-sm font-semibold transition-colors",
                    collapsed
                      ? "justify-center px-0"
                      : "px-3 uppercase tracking-wide",
                    isActive
                      ? "bg-[#EA580C] text-white rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                      : "text-white/60 hover:text-white hover:bg-white/10 rounded-2xl",
                    "focus:outline-none focus:ring-2 focus:ring-[#EA580C]/50",
                  )}
                >
                  <Icon
                    size={15}
                    strokeWidth={isActive ? 2.5 : 2}
                    className="shrink-0"
                  />
                  {!collapsed && <span>{label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div
        className={cn(
          "border-t-2 border-black/30 flex items-center",
          collapsed ? "p-2 justify-center" : "p-4 justify-between",
        )}
      >
        {!collapsed && (
          <div>
            <p className="text-white/30 text-xs font-medium">
              IA — CUNOC / USAC
            </p>
            <p className="text-white/20 text-xs">v1.0.0</p>
          </div>
        )}
        <ThemeToggle />
      </div>
    </aside>
  );
}
