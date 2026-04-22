"use client";

import { AlertTriangle } from "lucide-react";
import type {
  AvailableCourse,
  CoursePreference,
} from "@/types/student-schedule";
import { useMemo } from "react";

interface OverlapAlertProps {
  courses: AvailableCourse[];
  selected: CoursePreference[];
}

interface Overlap {
  courseA: string;
  courseB: string;
  day: number;
  time: string;
}

const DAYS = ["", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function OverlapAlert({ courses, selected }: OverlapAlertProps) {
  const overlaps = useMemo(() => {
    const selectedCourses = courses.filter((c) =>
      selected.some((s) => s.courseId === c.courseId),
    );
    const result: Overlap[] = [];

    for (let i = 0; i < selectedCourses.length; i++) {
      for (let j = i + 1; j < selectedCourses.length; j++) {
        const a = selectedCourses[i];
        const b = selectedCourses[j];
        for (const secA of a.sections ?? []) {
          for (const secB of b.sections ?? []) {
            if (secA.dayOfWeek === secB.dayOfWeek) {
              const startA = timeToMinutes(secA.startTime);
              const endA = startA + secA.duration;
              const startB = timeToMinutes(secB.startTime);
              const endB = startB + secB.duration;
              if (startA < endB && startB < endA) {
                result.push({
                  courseA: a.courseCode,
                  courseB: b.courseCode,
                  day: secA.dayOfWeek,
                  time: secA.startTime,
                });
              }
            }
          }
        }
      }
    }
    return result;
  }, [courses, selected]);

  if (overlaps.length === 0) return null;

  return (
    <div className="p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <AlertTriangle size={16} className="text-[#FF5252]" strokeWidth={2.5} />
        <p className="text-xs font-black uppercase tracking-wider text-[#FF5252]">
          Traslapes Potenciales Detectados ({overlaps.length})
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        {overlaps.slice(0, 5).map((o, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 text-xs font-bold text-(--fg)"
          >
            <span className="font-mono">{o.courseA}</span>
            <span className="text-(--fg-muted)">&times;</span>
            <span className="font-mono">{o.courseB}</span>
            <span className="text-(--fg-muted)">
              ({DAYS[o.day]} {o.time})
            </span>
          </div>
        ))}
        {overlaps.length > 5 && (
          <p className="text-[10px] font-bold text-(--fg-muted)">
            +{overlaps.length - 5} más...
          </p>
        )}
      </div>
      <p className="text-[10px] text-(--fg-muted)">
        El motor GA intentará resolver estos conflictos durante la generación.
      </p>
    </div>
  );
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
