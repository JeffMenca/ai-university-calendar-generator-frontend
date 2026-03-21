"use client";

import {
  AlertTriangle,
  FlaskConical,
  BookOpen,
  GripVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MatrixScheduleGene } from "@/types/ga";

interface ScheduleCellProps {
  gene: MatrixScheduleGene;
  /** True while this gene is being dragged */
  isDragging: boolean;
  onDragStart: (gene: MatrixScheduleGene) => void;
}

export default function ScheduleCell({
  gene,
  isDragging,
  onDragStart,
}: ScheduleCellProps) {
  const isLab = gene.isLab;
  const hasConflict = gene.hasConflict;

  return (
    <div
      draggable
      onDragStart={() => onDragStart(gene)}
      className={cn(
        "relative h-full w-full min-h-15 p-2 cursor-grab active:cursor-grabbing select-none",
        "border-2 transition-opacity duration-100",
        // Type-based background
        isLab && !hasConflict && "neo-card-lab",
        !isLab && !hasConflict && "neo-card-theory text-(--fg)",
        // Conflict overrides background & border with blink
        hasConflict && "neo-conflict bg-[#FF5252]/10 text-(--fg)",
        // Dragging ghost
        isDragging && "opacity-40",
      )}
    >
      {/* Drag handle icon */}
      <div className="absolute top-1 right-1 text-(--fg-muted) opacity-50">
        <GripVertical className="w-3 h-3" />
      </div>

      {/* Type icon */}
      <div className="flex items-center gap-1 mb-1">
        {isLab ? (
          <FlaskConical className="w-3 h-3 shrink-0 text-[#0C0A09]" />
        ) : (
          <BookOpen className="w-3 h-3 shrink-0 text-(--fg-muted)" />
        )}
        <span
          className={cn(
            "text-[9px] font-bold uppercase tracking-wider",
            isLab ? "text-[#0C0A09]" : "text-(--fg-muted)",
          )}
        >
          {isLab ? "Lab" : "Teoría"}
        </span>
        {hasConflict && (
          <AlertTriangle className="w-3 h-3 text-[#FF5252] ml-auto" />
        )}
      </div>

      {/* Course code + name */}
      <p
        className={cn(
          "text-[10px] font-black uppercase leading-tight",
          isLab ? "text-[#0C0A09]" : "text-(--fg)",
        )}
      >
        {gene.courseCode}
      </p>
      <p
        className={cn(
          "text-[11px] font-semibold leading-tight mt-0.5 line-clamp-2",
          isLab ? "text-[#0C0A09]" : "text-(--fg)",
        )}
      >
        {gene.courseName}
        {gene.section && (
          <span className="ml-1 opacity-70">({gene.section})</span>
        )}
      </p>

      {/* Professor */}
      <p
        className={cn(
          "text-[10px] leading-tight mt-1 truncate",
          isLab ? "text-[#0C0A09]/70" : "text-(--fg-muted)",
        )}
      >
        {gene.professorName}
      </p>

      {/* Conflict description */}
      {hasConflict && gene.conflictDescription && (
        <p className="text-[10px] text-[#FF5252] font-semibold mt-1 leading-tight line-clamp-2">
          {gene.conflictDescription}
        </p>
      )}

      {/* Duration badge for labs */}
      {isLab && (
        <span className="absolute bottom-1 right-1 bg-[#0C0A09] text-white text-[8px] font-bold px-1 py-0.5 uppercase">
          {gene.duration}min
        </span>
      )}
    </div>
  );
}
