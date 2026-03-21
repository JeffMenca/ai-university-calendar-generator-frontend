"use client";

import { Filter, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { ScheduleMatrixFilter } from "@/types/api";

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const YEAR_OPTIONS = [2024, 2025, 2026];

// CUNOC Engineering Division careers — mirrors mock data in data.service.ts
const CAREER_OPTIONS = [
  { id: 1, name: "Ing. en Sistemas" },
  { id: 2, name: "Ing. Civil" },
  { id: 3, name: "Ing. Mecánica" },
  { id: 4, name: "Ing. Industrial" },
  { id: 5, name: "Ing. Electrónica" },
];

interface ReportFiltersProps {
  filters: ScheduleMatrixFilter;
  onFiltersChange: (updated: ScheduleMatrixFilter) => void;
}

export default function ReportFilters({
  filters,
  onFiltersChange,
}: ReportFiltersProps) {
  const set = (partial: Partial<ScheduleMatrixFilter>) =>
    onFiltersChange({ ...filters, ...partial });

  const hasActiveFilters =
    filters.year !== undefined ||
    filters.semester !== undefined ||
    filters.careerId !== undefined;

  return (
    <div className="flex flex-wrap items-end gap-3 p-4 border-2 border-[var(--border)] bg-[var(--bg-surface)] neo-shadow rounded-3xl">
      {/* Label */}
      <div className="flex items-center gap-2 text-[var(--fg-muted)] shrink-0 pb-1">
        <Filter className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Filtros de Reporte
        </span>
      </div>

      {/* Year selector */}
      <div className="flex flex-col gap-1 min-w-[130px]">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">
          Año
        </label>
        <Select
          value={filters.year?.toString() ?? "all"}
          onValueChange={(v) =>
            set({ year: v === "all" ? undefined : Number(v) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todos los años" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los años</SelectItem>
            {YEAR_OPTIONS.map((y) => (
              <SelectItem key={y} value={y.toString()}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Semester selector */}
      <div className="flex flex-col gap-1 min-w-[130px]">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">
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

      {/* Career selector */}
      <div className="flex flex-col gap-1 min-w-[160px]">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">
          Carrera
        </label>
        <Select
          value={filters.careerId?.toString() ?? "all"}
          onValueChange={(v) =>
            set({ careerId: v === "all" ? undefined : Number(v) })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Todas las carreras" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las carreras</SelectItem>
            {CAREER_OPTIONS.map((c) => (
              <SelectItem key={c.id} value={c.id.toString()}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onFiltersChange({})}
          className="self-end"
        >
          <X className="w-3 h-3 mr-1" />
          Limpiar
        </Button>
      )}
    </div>
  );
}
