"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PensumCourseWithState } from "@/types/pensum";

interface PensumCourseDetailProps {
  course: PensumCourseWithState | null;
  onClose: () => void;
}

const STATE_LABELS: Record<
  string,
  { label: string; variant: "success" | "default" | "danger" | "outline" }
> = {
  passed: { label: "Aprobado", variant: "success" },
  available: { label: "Disponible", variant: "default" },
  blocked: { label: "Bloqueado", variant: "outline" },
  failed: { label: "Reprobado", variant: "danger" },
};

export default function PensumCourseDetail({
  course,
  onClose,
}: PensumCourseDetailProps) {
  if (!course) return null;

  const stateInfo = STATE_LABELS[course.state] ?? STATE_LABELS.blocked;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-md border-2 border-(--border) bg-(--bg-surface) rounded-3xl overflow-hidden"
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border)">
          <div>
            <p className="text-[10px] font-mono font-black uppercase tracking-widest text-(--fg-muted)">
              {course.courseCode}
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              {course.courseName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center h-8 w-8 border-2 border-(--border) rounded-2xl neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all text-(--fg)"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Badge variant={stateInfo.variant}>{stateInfo.label}</Badge>
            {!course.isMandatory && <Badge variant="lab">Opcional</Badge>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 border-2 border-(--border-muted) rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
                Créditos
              </p>
              <p className="text-lg font-black text-(--fg)">{course.credits}</p>
            </div>
            <div className="p-3 border-2 border-(--border-muted) rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
                Semestre
              </p>
              <p className="text-lg font-black text-(--fg)">
                {course.semester}
              </p>
            </div>
          </div>

          {course.grade !== undefined && course.grade !== null && (
            <div className="p-3 border-2 border-(--border-muted) rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
                Mejor Nota
              </p>
              <p className="text-lg font-black font-mono text-(--fg)">
                {course.grade.toFixed(1)}
              </p>
            </div>
          )}

          {course.attemptCount !== undefined && course.attemptCount > 0 && (
            <div className="p-3 border-2 border-(--border-muted) rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
                Total de Intentos
              </p>
              <p className="text-lg font-black text-(--fg)">
                {course.attemptCount}
                {course.attemptCount >= 3 && (
                  <span className="ml-2 text-sm text-[#FF5252]">
                    (¡Límite alcanzado!)
                  </span>
                )}
              </p>
            </div>
          )}

          {course.prerequisites.length > 0 && (
            <div className="p-3 border-2 border-(--border-muted) rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted) mb-2">
                Prerrequisitos
              </p>
              <div className="flex flex-wrap gap-1.5">
                {course.prerequisites.map((prereqId) => (
                  <Badge
                    key={prereqId}
                    variant="outline"
                    className="text-[10px]"
                  >
                    Curso #{prereqId}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
