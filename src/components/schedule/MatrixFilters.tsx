"use client";

import { Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ScheduleMatrixFilter } from "@/types/api";

const DAY_LABELS: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface MatrixFiltersProps {
  filters: ScheduleMatrixFilter;
  availableDays: number[];
  onFiltersChange: (updated: ScheduleMatrixFilter) => void;
}

export default function MatrixFilters({
  filters,
  availableDays,
  onFiltersChange,
}: MatrixFiltersProps) {
  const set = (partial: Partial<ScheduleMatrixFilter>) =>
    onFiltersChange({ ...filters, ...partial });

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 border-2 border-(--border) bg-(--bg-surface) neo-shadow rounded-3xl">
      {/* Label */}
      <div className="flex items-center gap-2 text-(--fg-muted) shrink-0">
        <Filter className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Filtros
        </span>
      </div>

      {/* Day selector */}
      <div className="flex flex-col gap-1 min-w-32.5">
        <label className="text-[10px] font-bold uppercase tracking-wider text-(--fg-muted)">
          Día
        </label>
        <Select
          value={filters.dayOfWeek?.toString() ?? "all"}
          onValueChange={(v) =>
            set({ dayOfWeek: v === "all" ? undefined : Number(v) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos los días" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los días</SelectItem>
            {availableDays.map((d) => (
              <SelectItem key={d} value={d.toString()}>
                {DAY_LABELS[d] ?? `Día ${d}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Type selector */}
      <div className="flex flex-col gap-1 min-w-32.5">
        <label className="text-[10px] font-bold uppercase tracking-wider text-(--fg-muted)">
          Tipo
        </label>
        <Select
          value={filters.type ?? "both"}
          onValueChange={(v) =>
            set({ type: v as ScheduleMatrixFilter["type"] })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Ambos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="both">Teoría y Labs</SelectItem>
            <SelectItem value="courses">Solo Teoría</SelectItem>
            <SelectItem value="labs">Solo Laboratorios</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Semester selector */}
      <div className="flex flex-col gap-1 min-w-32.5">
        <label className="text-[10px] font-bold uppercase tracking-wider text-(--fg-muted)">
          Semestre
        </label>
        <Select
          value={filters.semester?.toString() ?? "all"}
          onValueChange={(v) =>
            set({ semester: v === "all" ? undefined : Number(v) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {SEMESTER_OPTIONS.map((s) => (
              <SelectItem key={s} value={s.toString()}>
                Semestre {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Active filter chips */}
      {(filters.dayOfWeek || filters.type || filters.semester) && (
        <button
          onClick={() => onFiltersChange({})}
          className="ml-auto text-xs font-bold uppercase tracking-wider text-(--fg-muted) hover:text-[#FF5252] transition-colors border-2 border-dashed border-(--border-muted) rounded-3xl px-3 py-1 hover:border-[#FF5252]"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
