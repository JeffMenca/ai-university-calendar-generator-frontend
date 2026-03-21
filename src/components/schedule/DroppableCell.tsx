"use client";

import { cn } from "@/lib/utils";
import ScheduleCell from "./ScheduleCell";
import type { MatrixScheduleGene } from "@/types/ga";

export interface CellCoord {
  roomId: number;
  dayOfWeek: number;
  startTime: string;
}

interface DroppableCellProps {
  coord: CellCoord;
  gene: MatrixScheduleGene | null;
  rowSpan?: number;
  /** Id of the gene currently being dragged (null if nothing is dragged) */
  draggingGeneId: string | null;
  /** Coord that is currently hovered during a drag */
  overCoordKey: string | null;
  onDragStart: (gene: MatrixScheduleGene) => void;
  onDragOver: (coord: CellCoord) => void;
  onDrop: (coord: CellCoord) => void;
  onDragLeave: () => void;
}

function coordKey(c: CellCoord): string {
  return `${c.roomId}-${c.dayOfWeek}-${c.startTime}`;
}

export default function DroppableCell({
  coord,
  gene,
  rowSpan = 1,
  draggingGeneId,
  overCoordKey,
  onDragStart,
  onDragOver,
  onDrop,
  onDragLeave,
}: DroppableCellProps) {
  const isBeingDragged = gene !== null && draggingGeneId === gene.id;
  const isDragTarget =
    draggingGeneId !== null && overCoordKey === coordKey(coord);
  const isEmpty = gene === null;
  const canDrop = draggingGeneId !== null;

  const handleDragOver = (e: React.DragEvent<HTMLTableCellElement>) => {
    e.preventDefault(); // required to allow drop
    onDragOver(coord);
  };

  const handleDrop = (e: React.DragEvent<HTMLTableCellElement>) => {
    e.preventDefault();
    onDrop(coord);
  };

  return (
    <td
      rowSpan={rowSpan}
      className={cn(
        "border-[1px] border-[var(--border-muted)] align-top p-0.5",
        // Highlight valid drop target while dragging
        isDragTarget &&
          canDrop &&
          "bg-[#EA580C]/15 outline outline-[3px] outline-[#EA580C] outline-offset-[-3px]",
        // Empty droppable slot
        isEmpty && canDrop && "bg-[var(--bg-muted)]/50",
        // Keep consistent height for empty cells
        "min-w-[130px]",
      )}
      onDragOver={handleDragOver}
      onDragLeave={onDragLeave}
      onDrop={handleDrop}
    >
      {gene ? (
        <div
          className="h-full"
          style={{ minHeight: rowSpan > 1 ? `${rowSpan * 60}px` : "60px" }}
        >
          <ScheduleCell
            gene={gene}
            isDragging={isBeingDragged}
            onDragStart={onDragStart}
          />
        </div>
      ) : (
        <div
          className={cn(
            "h-full flex items-center justify-center",
            "min-h-15",
            isDragTarget && canDrop
              ? "neo-slot-empty border-2 border-dashed border-[#EA580C]"
              : "neo-slot-empty",
          )}
        >
          {isDragTarget && canDrop && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">
              Soltar aquí
            </span>
          )}
        </div>
      )}
    </td>
  );
}
