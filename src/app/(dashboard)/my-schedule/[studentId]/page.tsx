"use client";

import { use, useEffect, useState, useCallback } from "react";
import {
  ArrowLeft,
  Play,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import ScheduleWizardStepper from "@/components/my-schedule/ScheduleWizardStepper";
import CourseSelectionPanel from "@/components/my-schedule/CourseSelectionPanel";
import OverlapAlert from "@/components/my-schedule/OverlapAlert";
import StudentGAProgressChart from "@/components/my-schedule/StudentGAProgressChart";
import StudentScheduleResult from "@/components/my-schedule/StudentScheduleResult";
import StudentScheduleExport from "@/components/my-schedule/StudentScheduleExport";
import SavedScheduleManager from "@/components/my-schedule/SavedScheduleManager";
import { useStudentScheduler } from "@/hooks/useStudentScheduler";
import { useAsyncData } from "@/hooks/useAsyncData";
import { studentService } from "@/services/student.service";
import type { Student } from "@/types/student";
import type {
  AvailableCourse,
  CoursePreference,
  StudentSchedule,
} from "@/types/student-schedule";

const STEP_LABELS = ["Seleccionar", "Revisar", "Generar", "Resultados"];

interface PageProps {
  params: Promise<{ studentId: string }>;
}

export default function MyScheduleStudentPage({ params }: PageProps) {
  const { studentId: rawId } = use(params);
  const studentId = Number(rawId);

  const { state, chartData, generateSchedule, reset } = useStudentScheduler();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<CoursePreference[]>([]);
  const [courses, setCourses] = useState<AvailableCourse[] | null>(null);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const [viewingSchedule, setViewingSchedule] =
    useState<StudentSchedule | null>(null);

  const { data: student } = useAsyncData<Student>(
    () => studentService.getStudent(studentId),
    [studentId],
  );

  useEffect(() => {
    let cancelled = false;
    setCoursesLoading(true);
    setCoursesError(null);

    studentService
      .getAvailableCourses(studentId)
      .then((data) => {
        if (!cancelled) {
          setCourses(data);
          setCoursesLoading(false);
          const mandatory = data
            .filter((c) => c.isMandatory && c.status === "available")
            .map((c) => ({ courseId: c.courseId }));
          setSelected(mandatory);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCoursesError(
            err instanceof Error ? err.message : "Error al cargar cursos",
          );
          setCoursesLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [studentId]);

  useEffect(() => {
    if (state.status === "generating" && step < 3) setStep(3);
    if (state.status === "completed" && state.result) setStep(4);
  }, [state.status, state.result, step]);

  const handleGenerate = useCallback(() => {
    if (selected.length === 0) return;
    void generateSchedule(studentId, selected);
  }, [studentId, selected, generateSchedule]);

  const handleReset = useCallback(() => {
    reset();
    setStep(1);
    setViewingSchedule(null);
  }, [reset]);

  const currentGen = state.progress?.currentGeneration ?? 0;
  const currentFitness = state.progress?.bestFitness ?? 0;
  const currentMemory = state.progress?.memoryUsageMb ?? 0;
  const currentCourses = state.progress?.coursesIncluded ?? 0;

  return (
    <>
      <Header
        title="Mi Horario"
        subtitle={
          student
            ? `${student.name} — ${student.carnet}`
            : "Cargando estudiante..."
        }
      />

      <div className="mt-4 mb-4 flex items-center justify-between flex-wrap gap-3">
        <Link href="/my-schedule">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={14} className="mr-1.5" />
            Volver
          </Button>
        </Link>
        <ScheduleWizardStepper
          currentStep={step}
          totalSteps={4}
          labels={STEP_LABELS}
        />
      </div>

      {/* Saved schedules collapsible section */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setSavedOpen(!savedOpen)}
          className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-(--fg-muted) hover:text-(--fg) transition-colors"
        >
          {savedOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          Horarios Guardados
        </button>
        {savedOpen && (
          <div className="mt-3">
            <SavedScheduleManager
              studentId={studentId}
              onView={(schedule) => setViewingSchedule(schedule)}
            />
          </div>
        )}
      </div>

      {/* Viewing a saved schedule */}
      {viewingSchedule && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted)">
              Horario Guardado — {viewingSchedule.semester}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewingSchedule(null)}
            >
              Cerrar vista
            </Button>
          </div>
          <StudentScheduleResult
            result={{
              schedule: viewingSchedule,
              fitness: viewingSchedule.fitness,
              totalCourses: viewingSchedule.courses.length,
              totalCredits: 0,
              totalGenerations: 0,
              elapsedMs: 0,
              warnings: [],
            }}
          />
        </div>
      )}

      <div className="flex flex-col gap-6">
        {/* Step 1: Course selection */}
        {step === 1 && (
          <>
            <CourseSelectionPanel
              courses={courses}
              isLoading={coursesLoading}
              error={coursesError}
              selected={selected}
              onSelectionChange={setSelected}
            />
            {courses && <OverlapAlert courses={courses} selected={selected} />}
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => setStep(2)}
                disabled={selected.length === 0}
              >
                Continuar a Revisión
              </Button>
            </div>
          </>
        )}

        {/* Step 2: Review + Generate */}
        {step === 2 && (
          <>
            <div className="p-4 border-2 border-(--border) rounded-3xl bg-(--bg-surface) neo-shadow">
              <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted) mb-3">
                Cursos Seleccionados ({selected.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {selected.map((s) => {
                  const course = courses?.find(
                    (c) => c.courseId === s.courseId,
                  );
                  return (
                    <div
                      key={s.courseId}
                      className="px-3 py-1.5 border-2 border-(--border) rounded-full text-xs font-bold text-(--fg)"
                    >
                      {course?.courseCode ?? `#${s.courseId}`} —{" "}
                      {course?.courseName ?? ""}
                    </div>
                  );
                })}
              </div>
            </div>
            {courses && <OverlapAlert courses={courses} selected={selected} />}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="md" onClick={() => setStep(1)}>
                Atrás
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleGenerate}
                disabled={state.status === "generating"}
              >
                <Play size={14} className="mr-1.5" />
                Generar Horario
              </Button>
            </div>
          </>
        )}

        {/* Step 3: Generating */}
        {step === 3 && (
          <StudentGAProgressChart
            data={chartData}
            status={state.status}
            currentGeneration={currentGen}
            bestFitness={currentFitness}
            memoryUsageMb={currentMemory}
            coursesIncluded={currentCourses}
          />
        )}

        {/* Step 4: Results */}
        {step === 4 && state.result && (
          <>
            <StudentScheduleResult result={state.result} />
            <div className="flex items-center gap-3">
              <StudentScheduleExport result={state.result} />
              <Button variant="ghost" size="md" onClick={handleReset}>
                <RotateCcw size={14} className="mr-1.5" />
                Empezar de Nuevo
              </Button>
            </div>
          </>
        )}

        {/* Error state */}
        {state.status === "error" && (
          <div className="flex flex-col gap-3">
            <div className="p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
              <p className="text-xs font-black uppercase text-[#FF5252]">
                Error de Generación
              </p>
              <p className="text-sm text-(--fg-muted) mt-1">
                {state.errorMessage}
              </p>
            </div>
            <Button variant="primary" size="md" onClick={handleReset}>
              <RotateCcw size={14} className="mr-1.5" />
              Intentar de Nuevo
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
