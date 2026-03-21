"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ReportFilters from "@/components/reports/ReportFilters";
import ExecutionStatsGrid from "@/components/reports/ExecutionStatsGrid";
import ConflictLogList from "@/components/reports/ConflictLogList";
import ExportPanel from "@/components/reports/ExportPanel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { reportService } from "@/services/report.service";
import type { ScheduleMatrixFilter } from "@/types/api";

// ------ Loading skeleton -------------------------------------------------- //
function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-28 bg-[var(--bg-muted)] border-2 border-[var(--border-muted)] rounded-3xl"
        />
      ))}
    </div>
  );
}

function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 bg-[var(--bg-muted)] border-2 border-[var(--border-muted)] rounded-3xl"
        />
      ))}
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center p-6 border-2 border-[#FF5252] rounded-3xl bg-[var(--bg-surface)] text-[#FF5252] text-sm font-bold uppercase tracking-wide">
      Error: {message}
    </div>
  );
}

// -------------------------------------------------------------------------- //

export default function ReportsPage() {
  const [filters, setFilters] = useState<ScheduleMatrixFilter>({});

  const statsState = useAsyncData(
    useCallback(() => reportService.getExecutionStats(), []),
  );

  return (
    <>
      <Header
        title="Reportes y Análisis"
        subtitle="Exporta horarios y estadísticas de ejecución del AG"
      />

      <div className="mt-6 flex flex-col gap-6">
        {/* Filter bar */}
        <ReportFilters filters={filters} onFiltersChange={setFilters} />

        {/* Export buttons */}
        <ExportPanel filters={filters} />

        {/* Execution stats */}
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-black uppercase tracking-widest text-[var(--fg-muted)]">
            Estadísticas de Última Ejecución
          </h2>
          {statsState.status === "loading" || statsState.status === "idle" ? (
            <StatsSkeleton />
          ) : statsState.status === "error" ? (
            <ErrorState message={statsState.error} />
          ) : (
            <ExecutionStatsGrid stats={statsState.data} />
          )}
        </section>

        {/* Conflict log + Quick summary split */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Conflict log */}
          <section className="flex flex-col gap-3">
            <h2 className="text-xs font-black uppercase tracking-widest text-[var(--fg-muted)]">
              Log de Conflictos
            </h2>
            {statsState.status === "loading" || statsState.status === "idle" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Log de Conflictos</CardTitle>
                </CardHeader>
                <CardContent>
                  <ListSkeleton rows={4} />
                </CardContent>
              </Card>
            ) : statsState.status === "error" ? (
              <ErrorState message={statsState.error} />
            ) : (
              <ConflictLogList logs={statsState.data.conflictLogs} />
            )}
          </section>

          {/* Quick summary */}
          <section className="flex flex-col gap-3">
            <h2 className="text-xs font-black uppercase tracking-widest text-[var(--fg-muted)]">
              Resumen Rápido
            </h2>
            {statsState.status === "success" && (
              <Card>
                <CardContent className="p-6 flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 p-4 border-2 border-[var(--border)] rounded-3xl">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
                        Total Generaciones
                      </span>
                      <span className="text-lg font-black text-[var(--fg)]">
                        {statsState.data.totalGenerations.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 p-4 border-2 border-[var(--border)] rounded-3xl">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
                        Conflictos
                      </span>
                      <span className="text-lg font-black text-[var(--fg)]">
                        {statsState.data.conflictLogs.length}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 p-4 border-2 border-[var(--border)] rounded-3xl">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
                        Continuidad
                      </span>
                      <span className="text-lg font-black text-[var(--fg)]">
                        {statsState.data.consecutiveSchedulingPercent.toFixed(
                          1,
                        )}
                        %
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 p-4 border-2 border-[#00E676] rounded-3xl">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
                        Eficiencia
                      </span>
                      <span className="text-lg font-black text-[#00E676]">
                        {(
                          (statsState.data.bestFitness /
                            (statsState.data.executionTimeMs / 1000)) *
                          1000
                        ).toFixed(4)}
                        <span className="text-xs font-medium text-[var(--fg-muted)] ml-1">
                          f/s
                        </span>
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
