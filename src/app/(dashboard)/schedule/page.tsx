"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/layout/Header";
import MatrixFilters from "@/components/schedule/MatrixFilters";
import ScheduleMatrix, {
  ScheduleMatrixSkeleton,
  ScheduleMatrixError,
} from "@/components/schedule/ScheduleMatrix";
import { useAsyncData } from "@/hooks/useAsyncData";
import { reportService } from "@/services/report.service";
import type { ScheduleMatrixFilter } from "@/types/api";
import type { ScheduleMatrixData } from "@/types/ga";
import { adaptScheduleMatrix } from "@/types/ga";

import { Inbox } from "lucide-react";

export default function SchedulePage() {
  const [filters, setFilters] = useState<ScheduleMatrixFilter>({});

  const {
    data: rawData,
    status,
    error,
    refetch,
  } = useAsyncData<ScheduleMatrixData>(
    () => reportService.getScheduleMatrix(filters),
    // Re-fetch only when backend-relevant filters change (not dayOfWeek, which is client-side)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters.year, filters.semester, filters.careerId, filters.type],
  );

  const data = useMemo(
    () => (rawData ? adaptScheduleMatrix(rawData, filters.dayOfWeek) : null),
    [rawData, filters.dayOfWeek],
  );

  const isNoSchedule =
    status === "error" &&
    (error?.toLowerCase().includes("no active") ||
      error?.toLowerCase().includes("not found") ||
      error?.toLowerCase().includes("404"));

  return (
    <>
      <Header
        title="Matriz de Horarios"
        subtitle="Columnas: Salones — Filas: Franjas Horarias"
      />

      <div className="mt-6 space-y-4 min-w-0">
        {/* Filter bar — always visible */}
        <MatrixFilters
          filters={filters}
          availableDays={data?.availableDays ?? [1, 2, 3, 4, 5, 6]}
          onFiltersChange={setFilters}
        />

        {/* Matrix states */}
        {status === "loading" || status === "idle" ? (
          <ScheduleMatrixSkeleton />
        ) : isNoSchedule ? (
          <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-[var(--border-muted)] rounded-3xl bg-[var(--bg-muted)]">
            <Inbox className="w-10 h-10 text-[var(--fg-muted)] mb-3" />
            <p className="text-sm font-bold uppercase tracking-wider text-[var(--fg-muted)]">
              Sin horario activo
            </p>
            <p className="text-xs text-[var(--fg-muted)] mt-1">
              Ejecuta el Algoritmo Genético primero para generar un horario.
            </p>
          </div>
        ) : status === "error" ? (
          <ScheduleMatrixError
            message={error ?? "Error desconocido al obtener la matriz."}
            onRetry={refetch}
          />
        ) : data ? (
          <ScheduleMatrix data={data} />
        ) : null}
      </div>
    </>
  );
}
