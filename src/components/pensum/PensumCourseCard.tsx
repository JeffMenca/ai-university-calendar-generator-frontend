"use client";

import { cn } from "@/lib/utils";
import type { PensumCourseWithState } from "@/types/pensum";

interface PensumCourseCardProps {
  course: PensumCourseWithState;
  onClick?: (course: PensumCourseWithState) => void;
}

const STATE_CLASSES: Record<string, string> = {
  passed: "pensum-course-won",
  available: "pensum-course-available",
  blocked: "pensum-course-blocked",
  failed: "pensum-course-failed",
};

const STATE_DOT: Record<string, string> = {
  passed: "bg-[#00E676]",
  available: "bg-[#EA580C]",
  blocked: "bg-(--fg-muted)",
  failed: "bg-[#FF5252]",
};

export default function PensumCourseCard({
  course,
  onClick,
}: PensumCourseCardProps) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(course)}
      className={cn(
        "w-full p-3 text-left transition-transform hover:scale-[1.02] cursor-pointer",
        STATE_CLASSES[course.state] ?? "pensum-course-blocked",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-(--fg-muted)">
            {course.courseCode}
          </p>
          <p className="text-xs font-bold leading-tight truncate text-(--fg)">
            {course.courseName}
          </p>
        </div>
        <div
          className={cn(
            "shrink-0 w-2.5 h-2.5 rounded-full mt-1",
            STATE_DOT[course.state] ?? "bg-(--fg-muted)",
          )}
        />
      </div>
      <div className="flex items-center gap-2 mt-1.5">
        <span className="text-[10px] font-bold text-(--fg-muted)">
          {course.credits} cr
        </span>
        {course.grade !== undefined && course.grade !== null && (
          <span className="text-[10px] font-mono font-bold text-(--fg-muted)">
            Nota: {course.grade.toFixed(1)}
          </span>
        )}
        {course.attemptCount !== undefined && course.attemptCount > 1 && (
          <span className="text-[10px] font-bold text-[#FF5252]">
            x{course.attemptCount}
          </span>
        )}
        {!course.isMandatory && (
          <span className="text-[10px] font-bold text-[#00E5FF]">OPT</span>
        )}
      </div>
    </button>
  );
}
