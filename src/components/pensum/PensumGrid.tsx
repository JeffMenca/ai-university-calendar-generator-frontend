"use client";

import { useState } from "react";
import { AlertCircle, Inbox } from "lucide-react";
import PensumSemesterColumn from "./PensumSemesterColumn";
import PensumLegend from "./PensumLegend";
import PensumCourseDetail from "./PensumCourseDetail";
import { SkeletonCard } from "@/components/ui/skeleton";
import type {
  PensumVisualization,
  PensumCourseWithState,
} from "@/types/pensum";

interface PensumGridProps {
  data: PensumVisualization | null;
  isLoading: boolean;
  error: string | null;
}

export default function PensumGrid({
  data,
  isLoading,
  error,
}: PensumGridProps) {
  const [selectedCourse, setSelectedCourse] =
    useState<PensumCourseWithState | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} rows={4} />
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

  if (!data || data.semesters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
        <Inbox size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
        <span className="text-sm font-medium text-(--fg-muted)">
          Sin datos de pensum disponibles.
        </span>
      </div>
    );
  }

  const stats = {
    total: data.semesters.reduce((acc, s) => acc + s.courses.length, 0),
    passed: data.semesters.reduce(
      (acc, s) => acc + s.courses.filter((c) => c.state === "passed").length,
      0,
    ),
    available: data.semesters.reduce(
      (acc, s) => acc + s.courses.filter((c) => c.state === "available").length,
      0,
    ),
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Stats bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <PensumLegend />
        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wide text-(--fg-muted)">
          <span>
            Progreso: {data.creditsAccumulated}/{data.totalCredits} cr (
            {data.progressPercent.toFixed(1)}%)
          </span>
          <span>
            {stats.passed}/{stats.total} cursos aprobados
          </span>
          <span>{stats.available} disponibles</span>
        </div>
      </div>

      {/* Semester columns */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {data.semesters.map((semester) => (
            <PensumSemesterColumn
              key={semester.semester}
              semester={semester}
              onCourseClick={setSelectedCourse}
            />
          ))}
        </div>
      </div>

      <PensumCourseDetail
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />
    </div>
  );
}
