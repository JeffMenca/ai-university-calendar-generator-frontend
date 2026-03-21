"use client";

import { useMemo, useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Lock,
  Unlock,
  Search,
  Loader2,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  X,
  Users,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAsyncData } from "@/hooks/useAsyncData";
import { dataService } from "@/services/data.service";
import type {
  Professor,
  Course,
  ProfessorCourseEligibility,
} from "@/types/entities";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AssignmentFormData {
  professorId: string;
  courseId: string;
  isFixed: boolean;
}

interface DeletedKey {
  professorId: number;
  courseId: number;
}

function rowKey(professorId: number, courseId: number) {
  return `${professorId}-${courseId}`;
}

// ---------------------------------------------------------------------------
// Add-assignment modal
// ---------------------------------------------------------------------------

function AddAssignmentModal({
  professors,
  courses,
  onClose,
  onSuccess,
}: {
  professors: Professor[];
  courses: Course[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AssignmentFormData>({
    defaultValues: { professorId: "", courseId: "", isFixed: false },
  });

  const onSubmit = async (values: AssignmentFormData) => {
    await dataService.addProfessorCourseEligibility(
      parseInt(values.professorId, 10),
      parseInt(values.courseId, 10),
      values.isFixed,
    );
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md border-2 border-black bg-(--bg-surface) rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-black bg-(--bg)">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#EA580C]" />
            <h2 className="text-sm font-black uppercase tracking-wider text-(--fg)">
              Nueva Asignación Docente
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center border-2 border-black rounded-2xl hover:bg-[#FF5252]/10 hover:border-[#FF5252] hover:text-[#FF5252] transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label>Docente</Label>
            <Controller
              name="professorId"
              control={control}
              rules={{ required: "Selecciona un docente" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar docente…" />
                  </SelectTrigger>
                  <SelectContent>
                    {professors.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.staffId} — {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.professorId && (
              <p className="text-xs font-bold text-[#FF5252] uppercase">
                {errors.professorId.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Curso</Label>
            <Controller
              name="courseId"
              control={control}
              rules={{ required: "Selecciona un curso" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar curso…" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.code} — {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.courseId && (
              <p className="text-xs font-bold text-[#FF5252] uppercase">
                {errors.courseId.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="h-4 w-4 border-2 border-(--border) accent-[#EA580C] cursor-pointer"
              {...register("isFixed")}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-(--fg)">
              Asignación fija (el AG debe respetarla)
            </span>
          </label>

          <div className="flex gap-3 pt-2 border-t-2 border-black">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onClose}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? (
                <Loader2 size={14} className="mr-1.5 animate-spin" />
              ) : (
                <Save size={14} className="mr-1.5" />
              )}
              Crear
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ProfessorCourseMatrix() {
  const {
    status: profStatus,
    data: professors,
    error: profError,
  } = useAsyncData<Professor[]>(dataService.getProfessors);

  const {
    status: courseStatus,
    data: courses,
    error: courseError,
  } = useAsyncData<Course[]>(dataService.getCourses);

  const {
    status: eligStatus,
    data: eligibilities,
    error: eligError,
    refetch,
  } = useAsyncData<ProfessorCourseEligibility[]>(
    dataService.getProfessorCourseEligibilities,
  );

  const [deletedKeys, setDeletedKeys] = useState<Set<string>>(new Set());
  const [fixedOverrides, setFixedOverrides] = useState<Map<string, boolean>>(
    new Map(),
  );
  const [filter, setFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const professorMap = useMemo<Map<number, Professor>>(() => {
    const map = new Map<number, Professor>();
    for (const p of professors ?? []) map.set(p.id, p);
    return map;
  }, [professors]);

  const courseMap = useMemo<Map<number, Course>>(() => {
    const map = new Map<number, Course>();
    for (const c of courses ?? []) map.set(c.id, c);
    return map;
  }, [courses]);

  const visibleRows = useMemo(() => {
    const q = filter.toLowerCase();
    return (eligibilities ?? []).filter((e) => {
      if (deletedKeys.has(rowKey(e.professorId, e.courseId))) return false;
      if (!q) return true;
      const prof = professorMap.get(e.professorId);
      const course = courseMap.get(e.courseId);
      return (
        prof?.name.toLowerCase().includes(q) ||
        prof?.staffId.toLowerCase().includes(q) ||
        course?.name.toLowerCase().includes(q) ||
        course?.code.toLowerCase().includes(q)
      );
    });
  }, [eligibilities, deletedKeys, filter, professorMap, courseMap]);

  const handleDelete = useCallback((professorId: number, courseId: number) => {
    setDeletedKeys((prev) => new Set([...prev, rowKey(professorId, courseId)]));
    void dataService.removeProfessorCourseEligibility(courseId, professorId);
  }, []);

  const handleToggleFixed = useCallback(
    (professorId: number, courseId: number, currentFixed: boolean) => {
      const key = rowKey(professorId, courseId);
      const next = !currentFixed;
      setFixedOverrides((prev) => new Map(prev).set(key, next));
      void dataService.updateProfessorCourseEligibility(
        courseId,
        professorId,
        next,
      );
    },
    [],
  );

  const handleSuccess = useCallback(() => {
    setDeletedKeys(new Set());
    setFixedOverrides(new Map());
    refetch();
  }, [refetch]);

  const isLoading =
    profStatus === "loading" ||
    courseStatus === "loading" ||
    eligStatus === "loading";
  const hasError =
    profStatus === "error" ||
    courseStatus === "error" ||
    eligStatus === "error";
  const errorMsg = profError ?? courseError ?? eligError;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20">
        <Loader2 size={24} className="animate-spin text-[#EA580C]" />
        <span className="text-sm font-bold uppercase text-(--fg-muted)">
          Cargando asignaciones…
        </span>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
        <AlertCircle size={18} className="shrink-0 text-[#FF5252]" />
        <span className="text-sm font-bold uppercase text-[#FF5252]">
          {errorMsg ?? "Error al cargar datos"}
        </span>
      </div>
    );
  }

  const fixedCount = visibleRows.filter((e) => {
    const key = rowKey(e.professorId, e.courseId);
    return fixedOverrides.has(key)
      ? fixedOverrides.get(key)
      : e.isFixedAssignment;
  }).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <Badge variant="default">{visibleRows.length} asignaciones</Badge>
        <Badge variant="outline">{fixedCount} fijas</Badge>
        <div className="relative ml-auto w-72">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--fg-muted)"
          />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filtrar por docente o curso…"
            className="pl-8"
          />
        </div>
        <Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>
          <Plus size={13} className="mr-1.5" />
          Nueva
        </Button>
      </div>

      {/* Table */}
      {visibleRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
          <Users size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
          <span className="text-sm font-medium text-(--fg-muted)">
            {filter
              ? "No hay asignaciones que coincidan con el filtro."
              : "No hay asignaciones registradas. Usa el botón Nueva para crear una."}
          </span>
        </div>
      ) : (
        <div className="border-2 border-(--border) neo-shadow overflow-auto rounded-3xl">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-(--fg) text-(--bg)">
                <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider">
                  Docente
                </th>
                <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider">
                  Curso
                </th>
                <th className="px-4 py-3 text-center font-black text-xs uppercase tracking-wider w-24">
                  Tipo
                </th>
                <th className="px-4 py-3 text-right font-black text-xs uppercase tracking-wider w-24">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((e, rowIdx) => {
                const prof = professorMap.get(e.professorId);
                const course = courseMap.get(e.courseId);
                const key = rowKey(e.professorId, e.courseId);
                const isFixed = fixedOverrides.has(key)
                  ? fixedOverrides.get(key)!
                  : e.isFixedAssignment;

                return (
                  <tr
                    key={key}
                    className={[
                      "border-b-2 border-(--border-muted) transition-colors hover:bg-(--bg-muted)",
                      rowIdx % 2 === 0 ? "bg-(--bg-surface)" : "bg-(--bg)",
                    ].join(" ")}
                  >
                    {/* Professor */}
                    <td className="px-4 py-3">
                      <p className="font-bold text-(--fg) leading-tight">
                        {prof?.name ?? `Docente #${e.professorId}`}
                      </p>
                      <p className="font-mono text-xs text-[#EA580C]">
                        {prof?.staffId ?? "—"}
                      </p>
                    </td>

                    {/* Course */}
                    <td className="px-4 py-3">
                      <p className="font-bold text-(--fg) leading-tight">
                        {course?.name ?? `Curso #${e.courseId}`}
                      </p>
                      <p className="font-mono text-xs text-[#EA580C]">
                        {course?.code ?? "—"}
                      </p>
                    </td>

                    {/* Fixed toggle */}
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleFixed(e.professorId, e.courseId, isFixed)
                        }
                        title={
                          isFixed
                            ? "Quitar asignación fija"
                            : "Fijar asignación"
                        }
                        className={[
                          "inline-flex items-center gap-1.5 px-2 py-1 border-2 rounded-full text-xs font-bold transition-colors",
                          isFixed
                            ? "border-[#EA580C] text-[#EA580C] bg-[#EA580C]/10 hover:bg-[#EA580C]/20"
                            : "border-(--border-muted) text-(--fg-muted) hover:border-[#EA580C] hover:text-[#EA580C]",
                        ].join(" ")}
                      >
                        {isFixed ? (
                          <Lock size={10} strokeWidth={2.5} />
                        ) : (
                          <Unlock size={10} strokeWidth={2.5} />
                        )}
                        {isFixed ? "Fija" : "Pref."}
                      </button>
                    </td>

                    {/* Delete */}
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
                        onClick={() => handleDelete(e.professorId, e.courseId)}
                        title="Eliminar asignación"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {formOpen && (
        <AddAssignmentModal
          professors={professors ?? []}
          courses={courses ?? []}
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
