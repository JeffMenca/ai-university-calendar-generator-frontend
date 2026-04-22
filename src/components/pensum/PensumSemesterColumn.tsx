"use client";

import PensumCourseCard from "./PensumCourseCard";
import type { PensumSemester, PensumCourseWithState } from "@/types/pensum";

interface PensumSemesterColumnProps {
  semester: PensumSemester;
  onCourseClick?: (course: PensumCourseWithState) => void;
}

export default function PensumSemesterColumn({
  semester,
  onCourseClick,
}: PensumSemesterColumnProps) {
  return (
    <div className="flex flex-col gap-2 min-w-[180px]">
      <div className="text-center py-2 border-2 border-black rounded-3xl bg-(--fg) text-(--bg)">
        <p className="text-xs font-black uppercase tracking-wider">
          Semestre {semester.semester}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {semester.courses.map((course) => (
          <PensumCourseCard
            key={course.courseId}
            course={course}
            onClick={onCourseClick}
          />
        ))}
      </div>
    </div>
  );
}
