"use client";

import { useState, useMemo } from "react";
import { CheckSquare, AlertCircle, Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import type {
  AvailableCourse,
  CoursePreference,
} from "@/types/student-schedule";

interface CourseSelectionPanelProps {
  courses: AvailableCourse[] | null;
  isLoading: boolean;
  error: string | null;
  selected: CoursePreference[];
  onSelectionChange: (selection: CoursePreference[]) => void;
}

export default function CourseSelectionPanel({
  courses,
  isLoading,
  error,
  selected,
  onSelectionChange,
}: CourseSelectionPanelProps) {
  const [expandedSemester, setExpandedSemester] = useState<number | null>(null);

  const selectedIds = useMemo(
    () => new Set(selected.map((s) => s.courseId)),
    [selected],
  );

  const semesters = useMemo(() => {
    if (!courses) return [];
    const map = new Map<number, AvailableCourse[]>();
    for (const c of courses) {
      if (c.status !== "available") continue;
      const list = map.get(c.semester) ?? [];
      list.push(c);
      map.set(c.semester, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([sem, items]) => ({ semester: sem, courses: items }));
  }, [courses]);

  const toggleCourse = (course: AvailableCourse) => {
    if (selectedIds.has(course.courseId)) {
      onSelectionChange(selected.filter((s) => s.courseId !== course.courseId));
    } else {
      onSelectionChange([...selected, { courseId: course.courseId }]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} rows={3} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
        <AlertCircle size={18} className="shrink-0 text-[#FF5252]" />
        <span className="text-sm font-bold uppercase text-[#FF5252]">
          {error}
        </span>
      </div>
    );
  }

  if (semesters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
        <Inbox size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
        <span className="text-sm font-medium text-(--fg-muted)">
          No se encontraron cursos disponibles. Revise el historial académico.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted)">
          Cursos Disponibles
        </p>
        <Badge variant="default">{selected.length} seleccionados</Badge>
      </div>

      {semesters.map(({ semester, courses: semCourses }) => (
        <div
          key={semester}
          className="border-2 border-(--border) rounded-3xl overflow-hidden"
          style={{ boxShadow: "var(--shadow-neo)" }}
        >
          <button
            type="button"
            onClick={() =>
              setExpandedSemester(
                expandedSemester === semester ? null : semester,
              )
            }
            className="w-full flex items-center justify-between px-4 py-3 bg-(--bg-muted) hover:bg-[#EA580C]/5 transition-colors"
          >
            <span className="text-xs font-black uppercase tracking-wide text-(--fg)">
              Semestre {semester}
            </span>
            <span className="text-xs font-bold text-(--fg-muted)">
              {semCourses.length} cursos
            </span>
          </button>

          {(expandedSemester === semester || expandedSemester === null) && (
            <div className="p-3 flex flex-col gap-2">
              {semCourses.map((course) => {
                const isSelected = selectedIds.has(course.courseId);
                return (
                  <button
                    key={course.courseId}
                    type="button"
                    onClick={() => toggleCourse(course)}
                    className={[
                      "flex items-center gap-3 p-3 border-2 rounded-2xl transition-all text-left w-full",
                      isSelected
                        ? "border-[#EA580C] bg-[#EA580C]/10"
                        : "border-(--border-muted) hover:border-(--border)",
                    ].join(" ")}
                  >
                    <div
                      className={[
                        "shrink-0 w-5 h-5 border-2 rounded flex items-center justify-center",
                        isSelected
                          ? "border-[#EA580C] bg-[#EA580C]"
                          : "border-(--border-muted)",
                      ].join(" ")}
                    >
                      {isSelected && (
                        <CheckSquare
                          size={12}
                          className="text-white"
                          strokeWidth={3}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-(--fg-muted)">
                          {course.courseCode}
                        </span>
                        {course.isMandatory && (
                          <Badge variant="outline" className="text-[8px] py-0">
                            OBL
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs font-bold truncate text-(--fg)">
                        {course.courseName}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-(--fg-muted)">
                          {course.credits} cr
                        </span>
                        <span className="text-[10px] text-(--fg-muted)">
                          {course.sections?.length ?? 0} secciones
                        </span>
                        {course.bottleneckScore > 0 && (
                          <Badge
                            variant="danger"
                            className="text-[8px] py-0 px-1.5"
                          >
                            BN: {course.bottleneckScore}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
