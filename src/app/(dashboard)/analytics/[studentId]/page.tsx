"use client";

import { use } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import AnalyticsSummaryGrid from "@/components/analytics/AnalyticsSummaryGrid";
import AverageComparison from "@/components/analytics/AverageComparison";
import SemesterBreakdownChart from "@/components/analytics/SemesterBreakdownChart";
import HardestCoursesTable from "@/components/analytics/HardestCoursesTable";
import RepetitionAlerts from "@/components/analytics/RepetitionAlerts";
import { useAsyncData } from "@/hooks/useAsyncData";
import { analyticsService } from "@/services/analytics.service";
import { studentService } from "@/services/student.service";
import type { DashboardPayload } from "@/types/analytics";
import type { Student } from "@/types/student";

interface PageProps {
  params: Promise<{ studentId: string }>;
}

export default function AnalyticsStudentPage({ params }: PageProps) {
  const { studentId: rawId } = use(params);
  const studentId = Number(rawId);

  const { data: student } = useAsyncData<Student>(
    () => studentService.getStudent(studentId),
    [studentId],
  );

  const {
    data: dashboard,
    status,
    error,
  } = useAsyncData<DashboardPayload>(
    () => analyticsService.getDashboard(studentId),
    [studentId],
  );

  return (
    <>
      <Header
        title="Analítica Académica"
        subtitle={
          student
            ? `${student.name} — ${student.carnet}`
            : "Cargando estudiante..."
        }
      />

      <div className="mt-4 mb-4">
        <Link href="/analytics">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={14} className="mr-1.5" />
            Volver
          </Button>
        </Link>
      </div>

      {status === "loading" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} rows={2} />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
          <p className="text-sm font-bold uppercase text-[#FF5252]">
            {error ?? "Error al cargar analítica"}
          </p>
        </div>
      )}

      {status === "success" && dashboard && (
        <div className="flex flex-col gap-6">
          <AnalyticsSummaryGrid progress={dashboard.progress} />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3">
              <SemesterBreakdownChart data={dashboard.semesterBreakdown} />
            </div>
            <div className="lg:col-span-2">
              <AverageComparison averages={dashboard.averages} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <HardestCoursesTable courses={dashboard.hardestCourses} />
            <RepetitionAlerts alerts={dashboard.repetitionAlerts} />
          </div>
        </div>
      )}
    </>
  );
}
