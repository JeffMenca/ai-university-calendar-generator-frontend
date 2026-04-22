"use client";

import { use, useEffect, useState } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import PensumGrid from "@/components/pensum/PensumGrid";
import { useAsyncData } from "@/hooks/useAsyncData";
import { studentService } from "@/services/student.service";
import { pensumService } from "@/services/pensum.service";
import type { Student } from "@/types/student";
import type { PensumVisualization } from "@/types/pensum";

interface PageProps {
  params: Promise<{ studentId: string }>;
}

export default function StudentPensumPage({ params }: PageProps) {
  const { studentId: rawId } = use(params);
  const studentId = Number(rawId);

  const [visualization, setVisualization] =
    useState<PensumVisualization | null>(null);
  const [vizLoading, setVizLoading] = useState(true);
  const [vizError, setVizError] = useState<string | null>(null);

  const { data: student, status: studentStatus } = useAsyncData<Student>(
    () => studentService.getStudent(studentId),
    [studentId],
  );

  useEffect(() => {
    if (!student?.pensumId) return;

    let cancelled = false;
    setVizLoading(true);
    setVizError(null);

    pensumService
      .getPensumVisualization(student.pensumId, studentId)
      .then((data) => {
        if (!cancelled) {
          setVisualization(data);
          setVizLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setVizError(
            err instanceof Error ? err.message : "Failed to load pensum",
          );
          setVizLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [student?.pensumId, studentId]);

  const isLoading = studentStatus === "loading" || vizLoading;

  return (
    <>
      <Header
        title="Visualización de Pensum"
        subtitle={
          student
            ? `${student.name} — ${student.carnet} — ${student.pensumName ?? "Pensum"}`
            : "Cargando estudiante..."
        }
      />

      <div className="mt-4 mb-4">
        <Link href="/students">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={14} className="mr-1.5" />
            Volver a Estudiantes
          </Button>
        </Link>
      </div>

      {student && (
        <div className="mb-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 px-4 py-2 border-2 border-(--border) rounded-3xl bg-(--bg-surface) neo-shadow">
            <BookOpen size={14} className="text-[#EA580C]" />
            <span className="text-xs font-bold uppercase tracking-wide text-(--fg)">
              {student.careerName ?? `Career #${student.careerId}`}
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 border-2 border-(--border) rounded-3xl bg-(--bg-surface) neo-shadow">
            <span className="text-xs font-bold uppercase tracking-wide text-(--fg)">
              Ingreso: {student.entryYear}
            </span>
          </div>
        </div>
      )}

      <PensumGrid data={visualization} isLoading={isLoading} error={vizError} />
    </>
  );
}
