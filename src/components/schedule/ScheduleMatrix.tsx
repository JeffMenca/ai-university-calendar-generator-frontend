"use client";

import { useState, useCallback, useMemo, useRef } from "react";
import { AlertCircle, Inbox, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import DroppableCell, { type CellCoord } from "./DroppableCell";
import ConflictAlertModal from "./ConflictAlertModal";
import { useDragDrop } from "@/hooks/useDragDrop";
import { dataService } from "@/services/data.service";
import type { MatrixScheduleGene, ScheduleMatrixViewData } from "@/types/ga";
import type { ManualOverrideWarning } from "@/types/api";

const TIMESLOT_DURATION_MINUTES = 50;

/** Ensure time string is always zero-padded HH:mm to satisfy backend regex */
function padTime(time: string): string {
  const [h, m] = time.split(":");
  return `${(h ?? "0").padStart(2, "0")}:${(m ?? "00").padStart(2, "0")}`;
}

const DAY_LABELS: Record<number, string> = {
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

// Compute how many time-slot rows a gene occupies based on its duration
function computeRowSpan(duration: number): number {
  return Math.round(duration / TIMESLOT_DURATION_MINUTES);
}

interface PendingDrop {
  gene: MatrixScheduleGene;
  target: CellCoord;
}

interface ScheduleMatrixProps {
  data: ScheduleMatrixViewData;
}

export default function ScheduleMatrix({ data }: ScheduleMatrixProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [genes, setGenes] = useState<MatrixScheduleGene[]>(data.genes);
  const [pendingDrop, setPendingDrop] = useState<PendingDrop | null>(null);
  const [conflictWarnings, setConflictWarnings] = useState<
    ManualOverrideWarning[]
  >([]);
  const [isOverriding, setIsOverriding] = useState(false);

  // Derive unique days present in the visible genes
  const displayDays = useMemo(() => {
    const days = [...new Set(genes.map((g) => g.dayOfWeek))].sort(
      (a, b) => a - b,
    );
    return days.length > 0 ? days : data.availableDays;
  }, [genes, data.availableDays]);

  // Build a lookup: "roomId-dayOfWeek-startTime" -> gene
  const geneMap = useMemo(() => {
    const map = new Map<string, MatrixScheduleGene>();
    for (const gene of genes) {
      map.set(`${gene.roomId}-${gene.dayOfWeek}-${gene.startTime}`, gene);
    }
    return map;
  }, [genes]);

  // Build a set of occupied cell keys (cells spanned by a multi-row gene)
  const occupiedKeys = useMemo(() => {
    const occupied = new Set<string>();
    for (const gene of genes) {
      const span = computeRowSpan(gene.duration);
      if (span <= 1) continue;
      const slotIndex = data.timeSlots.indexOf(gene.startTime);
      // Mark slots after the first as occupied (no <td> rendered for them)
      for (let s = 1; s < span; s++) {
        const slot = data.timeSlots[slotIndex + s];
        if (slot) {
          occupied.add(`${gene.roomId}-${gene.dayOfWeek}-${slot}`);
        }
      }
    }
    return occupied;
  }, [genes, data.timeSlots]);

  // ---- Drag & Drop handler ---------------------------------------------------
  const handleDropAttempt = useCallback(
    async (gene: MatrixScheduleGene, target: CellCoord) => {
      setIsOverriding(true);
      try {
        const result = await dataService.manualOverride(gene.courseId, {
          roomId: target.roomId,
          dayOfWeek: target.dayOfWeek,
          startTime: padTime(target.startTime),
        });

        if (result.warnings.length > 0) {
          // Present conflict modal — user decides
          setPendingDrop({ gene, target });
          setConflictWarnings(result.warnings);
        } else {
          // No conflicts — apply move immediately
          applyMove(gene, target);
        }
      } finally {
        setIsOverriding(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  /** Commit the gene move in local state */
  function applyMove(gene: MatrixScheduleGene, target: CellCoord) {
    setGenes((prev) =>
      prev.map((g) =>
        g.id === gene.id
          ? {
              ...g,
              roomId: target.roomId,
              roomName:
                data.rooms.find((r) => r.id === target.roomId)?.name ??
                g.roomName,
              dayOfWeek: target.dayOfWeek,
              startTime: target.startTime,
              // Clear conflict flags after a deliberate user move
              hasConflict: false,
              conflictDescription: undefined,
            }
          : g,
      ),
    );
  }

  const {
    draggingGeneId,
    overCoordKey,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  } = useDragDrop({ onDrop: handleDropAttempt });

  const handleConflictConfirm = () => {
    if (pendingDrop) applyMove(pendingDrop.gene, pendingDrop.target);
    setPendingDrop(null);
    setConflictWarnings([]);
  };

  const handleConflictCancel = () => {
    setPendingDrop(null);
    setConflictWarnings([]);
  };

  if (genes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 neo-slot-empty border-2 border-dashed border-(--border-muted)">
        <Inbox className="w-10 h-10 text-(--fg-muted) mb-3" />
        <p className="text-sm font-bold uppercase tracking-wider text-(--fg-muted)">
          Sin datos de horario
        </p>
        <p className="text-xs text-(--fg-muted) mt-1">
          Ejecuta el AG primero o ajusta los filtros.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Overriding indicator */}
      {isOverriding && (
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C] mb-3">
          <span className="inline-block w-2 h-2 bg-[#EA580C] animate-pulse" />
          Validando movimiento…
        </div>
      )}

      {/* Scroll controls */}
      <div className="flex items-center justify-end gap-2 mb-2">
        <button
          type="button"
          onClick={() =>
            scrollRef.current?.scrollBy({ left: -320, behavior: "smooth" })
          }
          className="flex items-center justify-center w-8 h-8 rounded-2xl border-2 border-black bg-(--bg-surface) neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-transform"
          aria-label="Desplazar izquierda"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            scrollRef.current?.scrollBy({ left: 320, behavior: "smooth" })
          }
          className="flex items-center justify-center w-8 h-8 rounded-2xl border-2 border-black bg-(--bg-surface) neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-transform"
          aria-label="Desplazar derecha"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable matrix wrapper */}
      <div
        ref={scrollRef}
        className="w-full overflow-x-auto overflow-y-visible border-2 border-[var(--border)] neo-shadow rounded-3xl"
        style={{ maxWidth: "100%" }}
        onDragEnd={handleDragEnd}
      >
        {/* One sub-table per day */}
        {displayDays.map((day) => {
          const genesForDay = genes.filter((g) => g.dayOfWeek === day);
          const hasActivity = genesForDay.length > 0;

          return (
            <div key={day} className="mb-0">
              {/* Day header */}
              <div className="flex items-center gap-3 px-4 py-2 bg-[#EA580C] border-b-2 border-[var(--border)]">
                <span className="text-sm font-black uppercase tracking-widest text-white">
                  {DAY_LABELS[day] ?? `Día ${day}`}
                </span>
                {!hasActivity && (
                  <span className="text-xs text-white/70 font-medium">
                    (sin clases)
                  </span>
                )}
              </div>

              <table
                className="w-full border-collapse table-fixed"
                style={{ minWidth: `${data.rooms.length * 140 + 80}px` }}
              >
                {/* Column headers — rooms */}
                <thead>
                  <tr>
                    <th className="w-20 border-[1px] border-[var(--border-muted)] bg-[var(--bg-muted)] px-2 py-2 text-left sticky left-0 z-10">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)]">
                        Hora
                      </span>
                    </th>
                    {data.rooms.map((room) => (
                      <th
                        key={room.id}
                        className={cn(
                          "border-[1px] border-[var(--border-muted)] px-2 py-2 text-center min-w-[130px]",
                          room.isLab
                            ? "bg-[#00E5FF]/20"
                            : "bg-[var(--bg-muted)]",
                        )}
                      >
                        <p className="text-[10px] font-black uppercase tracking-wider text-[var(--fg)]">
                          {room.name}
                        </p>
                        <p className="text-[9px] text-[var(--fg-muted)] font-medium">
                          {room.isLab ? "Laboratorio" : `Cap. ${room.capacity}`}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Rows — time slots */}
                <tbody>
                  {data.timeSlots.map((slot) => (
                    <tr key={slot}>
                      {/* Time label — sticky left */}
                      <td className="w-20 border-[1px] border-[var(--border-muted)] bg-[var(--bg-muted)] px-2 py-1 text-center sticky left-0 z-10">
                        <span className="text-[11px] font-bold text-[var(--fg)]">
                          {slot}
                        </span>
                      </td>

                      {/* One cell per room */}
                      {data.rooms.map((room) => {
                        const cellKey = `${room.id}-${day}-${slot}`;

                        // Skip cells occupied by a spanning gene
                        if (occupiedKeys.has(cellKey)) return null;

                        const gene = geneMap.get(cellKey) ?? null;
                        const rowSpan = gene
                          ? computeRowSpan(gene.duration)
                          : 1;

                        const coord: CellCoord = {
                          roomId: room.id,
                          dayOfWeek: day,
                          startTime: slot,
                        };

                        return (
                          <DroppableCell
                            key={cellKey}
                            coord={coord}
                            gene={gene}
                            rowSpan={rowSpan}
                            draggingGeneId={draggingGeneId}
                            overCoordKey={overCoordKey}
                            onDragStart={handleDragStart}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                          />
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mt-4 px-1">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-[var(--border)] bg-[var(--bg-surface)]" />
          <span className="text-xs font-medium text-[var(--fg-muted)]">
            Teoría
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-[var(--border)] bg-[#00E5FF]" />
          <span className="text-xs font-medium text-[var(--fg-muted)]">
            Laboratorio
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-[#FF5252] bg-[#FF5252]/10 neo-conflict" />
          <span className="text-xs font-medium text-[var(--fg-muted)]">
            Conflicto
          </span>
        </div>
        <span className="ml-auto text-[10px] text-[var(--fg-muted)] font-medium uppercase tracking-wider">
          Arrastra un bloque para reubicar
        </span>
      </div>

      {/* Conflict warning modal */}
      <ConflictAlertModal
        open={conflictWarnings.length > 0 && pendingDrop !== null}
        warnings={conflictWarnings}
        onConfirm={handleConflictConfirm}
        onCancel={handleConflictCancel}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

export function ScheduleMatrixSkeleton() {
  return (
    <div className="border-2 border-[var(--border)] neo-shadow overflow-hidden rounded-3xl">
      <div className="h-10 bg-[#EA580C]/30 animate-pulse" />
      <div className="overflow-auto">
        <table className="w-full border-collapse" style={{ minWidth: "700px" }}>
          <thead>
            <tr>
              {[80, 140, 140, 140, 140, 140].map((w, i) => (
                <th
                  key={i}
                  className="border-[1px] border-[var(--border-muted)] p-2"
                >
                  <div
                    className="h-8 bg-[var(--bg-muted)] animate-pulse"
                    style={{ width: `${w}px` }}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 7 }).map((_, r) => (
              <tr key={r}>
                {[80, 140, 140, 140, 140, 140].map((w, c) => (
                  <td
                    key={c}
                    className="border-[1px] border-[var(--border-muted)] p-1"
                  >
                    <div
                      className={cn(
                        "h-14 animate-pulse",
                        c === 0
                          ? "bg-[var(--bg-muted)]"
                          : "bg-[var(--bg-surface)]",
                      )}
                      style={{
                        width: `${w}px`,
                        animationDelay: `${(r + c) * 60}ms`,
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Error state
// ---------------------------------------------------------------------------

interface ScheduleMatrixErrorProps {
  message: string;
  onRetry: () => void;
}

export function ScheduleMatrixError({
  message,
  onRetry,
}: ScheduleMatrixErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 border-2 border-[#FF5252] neo-shadow-red bg-[#FF5252]/5 rounded-3xl">
      <AlertCircle className="w-10 h-10 text-[#FF5252] mb-3" />
      <p className="text-sm font-bold uppercase tracking-wider text-[#FF5252]">
        Error al cargar la matriz
      </p>
      <p className="text-xs text-[var(--fg-muted)] mt-1 max-w-sm text-center">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="mt-4 text-xs font-bold uppercase tracking-wider border-2 border-[#FF5252] rounded-3xl px-4 py-2 text-[#FF5252] hover:bg-[#FF5252] hover:text-white transition-colors"
      >
        Reintentar
      </button>
    </div>
  );
}
