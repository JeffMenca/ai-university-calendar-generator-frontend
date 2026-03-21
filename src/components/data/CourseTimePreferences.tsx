"use client";

import { useMemo, useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Clock,
  Plus,
  Trash2,
  Lock,
  Unlock,
  Search,
  Loader2,
  AlertCircle,
  X,
  Save,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAsyncData } from "@/hooks/useAsyncData";
import { dataService } from "@/services/data.service";
import type { Course, CourseTimePreference } from "@/types/entities";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TimePreferenceFormData {
  courseId: string;
  startTime: string;
  endTime: string;
  isFixed: boolean;
}

interface EditTarget {
  courseId: number;
  originalStartTime: string;
  originalEndTime: string;
  isFixed: boolean;
}

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function rowKey(courseId: number, startTime: string, endTime: string): string {
  return `${courseId}|${startTime}|${endTime}`;
}

// ---------------------------------------------------------------------------
// Modal form
// ---------------------------------------------------------------------------

function TimePreferenceModal({
  courses,
  editTarget,
  onClose,
  onSuccess,
}: {
  courses: Course[];
  editTarget: EditTarget | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const isNew = editTarget === null;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TimePreferenceFormData>({
    defaultValues: {
      courseId: editTarget ? String(editTarget.courseId) : "",
      startTime: editTarget?.originalStartTime ?? "",
      endTime: editTarget?.originalEndTime ?? "",
      isFixed: editTarget?.isFixed ?? false,
    },
  });

  const onSubmit = async (values: TimePreferenceFormData) => {
    const courseId = parseInt(values.courseId, 10);
    if (isNew) {
      await dataService.createCourseTimePreference(
        courseId,
        values.startTime,
        values.endTime,
        values.isFixed,
      );
    } else {
      await dataService.updateCourseTimePreference(
        editTarget!.courseId,
        editTarget!.originalStartTime,
        editTarget!.originalEndTime,
        values.isFixed,
      );
    }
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
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-black bg-(--bg)">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#EA580C]" />
            <h2 className="text-sm font-black uppercase tracking-wider text-(--fg)">
              {isNew ? "Nueva Preferencia Horaria" : "Editar Preferencia"}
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

        {/* Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 flex flex-col gap-4"
        >
          {/* Course */}
          <div className="flex flex-col gap-1.5">
            <Label>Curso</Label>
            <Controller
              name="courseId"
              control={control}
              rules={{ required: "Selecciona un curso" }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={!isNew}
                >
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

          {/* Times */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Hora inicio (HH:mm)</Label>
              <Input
                placeholder="07:00"
                disabled={!isNew}
                {...register("startTime", {
                  required: "Requerido",
                  pattern: { value: TIME_24H_REGEX, message: "Formato HH:mm" },
                })}
              />
              {errors.startTime && (
                <p className="text-xs font-bold text-[#FF5252] uppercase">
                  {errors.startTime.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Hora fin (HH:mm)</Label>
              <Input
                placeholder="12:00"
                disabled={!isNew}
                {...register("endTime", {
                  required: "Requerido",
                  pattern: { value: TIME_24H_REGEX, message: "Formato HH:mm" },
                })}
              />
              {errors.endTime && (
                <p className="text-xs font-bold text-[#FF5252] uppercase">
                  {errors.endTime.message}
                </p>
              )}
            </div>
          </div>

          {/* Fixed */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="h-4 w-4 border-2 border-(--border) accent-[#EA580C] cursor-pointer"
              {...register("isFixed")}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-(--fg)">
              Horario fijo (el AG debe respetarlo)
            </span>
          </label>

          {/* Actions */}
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
              {isNew ? "Crear" : "Guardar"}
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

export default function CourseTimePreferences() {
  const {
    status: courseStatus,
    data: courses,
    error: courseError,
  } = useAsyncData<Course[]>(dataService.getCourses);

  const {
    status: prefStatus,
    data: preferences,
    error: prefError,
    refetch,
  } = useAsyncData<CourseTimePreference[]>(
    dataService.getCourseTimePreferences,
  );

  const [deletedKeys, setDeletedKeys] = useState<Set<string>>(new Set());
  const [courseFilter, setCourseFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);

  const courseMap = useMemo<Map<number, Course>>(() => {
    const map = new Map<number, Course>();
    for (const c of courses ?? []) map.set(c.id, c);
    return map;
  }, [courses]);

  const visiblePrefs = useMemo(() => {
    const filter = courseFilter.toLowerCase();
    return (preferences ?? []).filter((p) => {
      if (deletedKeys.has(rowKey(p.courseId, p.startTime, p.endTime))) {
        return false;
      }
      if (!filter) return true;
      const course = courseMap.get(p.courseId);
      return (
        course?.name.toLowerCase().includes(filter) ||
        course?.code.toLowerCase().includes(filter)
      );
    });
  }, [preferences, deletedKeys, courseFilter, courseMap]);

  const handleDelete = useCallback(
    (courseId: number, startTime: string, endTime: string) => {
      const key = rowKey(courseId, startTime, endTime);
      setDeletedKeys((prev) => new Set([...prev, key]));
      void dataService.removeCourseTimePreference(courseId, startTime, endTime);
    },
    [],
  );

  const handleEdit = useCallback((pref: CourseTimePreference) => {
    setEditTarget({
      courseId: pref.courseId,
      originalStartTime: pref.startTime,
      originalEndTime: pref.endTime,
      isFixed: pref.isFixed,
    });
    setFormOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setDeletedKeys(new Set());
    refetch();
  }, [refetch]);

  const isLoading = courseStatus === "loading" || prefStatus === "loading";
  const hasError = courseStatus === "error" || prefStatus === "error";
  const errorMsg = courseError ?? prefError;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20">
        <Loader2 size={24} className="animate-spin text-[#EA580C]" />
        <span className="text-sm font-bold uppercase text-(--fg-muted)">
          Cargando preferencias horarias…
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

  const fixedCount = visiblePrefs.filter((p) => p.isFixed).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Badge variant="default">{visiblePrefs.length} preferencias</Badge>
          <Badge variant="outline">{fixedCount} fijas</Badge>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-56">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-(--fg-muted)"
            />
            <Input
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              placeholder="Filtrar por curso…"
              className="pl-8"
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditTarget(null);
              setFormOpen(true);
            }}
          >
            <Plus size={13} className="mr-1.5" />
            Nueva
          </Button>
        </div>
      </div>

      {/* Table */}
      {visiblePrefs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
          <Clock size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
          <span className="text-sm font-medium text-(--fg-muted)">
            No hay preferencias horarias registradas.
          </span>
        </div>
      ) : (
        <div className="border-2 border-(--border) neo-shadow overflow-auto rounded-3xl">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-(--fg) text-(--bg)">
                <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider">
                  Curso
                </th>
                <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider w-30">
                  Inicio
                </th>
                <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider w-30">
                  Fin
                </th>
                <th className="px-4 py-3 text-center font-black text-xs uppercase tracking-wider w-25">
                  Tipo
                </th>
                <th className="px-4 py-3 text-right font-black text-xs uppercase tracking-wider w-25">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {visiblePrefs.map((pref, rowIdx) => {
                const course = courseMap.get(pref.courseId);
                return (
                  <tr
                    key={rowKey(pref.courseId, pref.startTime, pref.endTime)}
                    className={[
                      "border-b-2 border-(--border-muted) transition-colors hover:bg-(--bg-muted)",
                      rowIdx % 2 === 0 ? "bg-(--bg-surface)" : "bg-(--bg)",
                    ].join(" ")}
                  >
                    {/* Course */}
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-bold text-(--fg) leading-tight">
                          {course?.name ?? `Curso #${pref.courseId}`}
                        </p>
                        <p className="font-mono text-xs text-[#EA580C]">
                          {course?.code ?? "—"}
                        </p>
                      </div>
                    </td>

                    {/* Start */}
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-sm text-(--fg)">
                        {pref.startTime}
                      </span>
                    </td>

                    {/* End */}
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-sm text-(--fg)">
                        {pref.endTime}
                      </span>
                    </td>

                    {/* Fixed */}
                    <td className="px-4 py-3 text-center">
                      {pref.isFixed ? (
                        <Badge variant="default">
                          <Lock size={10} className="mr-1" />
                          Fijo
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          <Unlock size={10} className="mr-1" />
                          Pref.
                        </Badge>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-[#EA580C]/10 hover:text-[#EA580C] hover:border-[#EA580C]"
                          onClick={() => handleEdit(pref)}
                          title="Editar preferencia"
                        >
                          {pref.isFixed ? (
                            <Lock size={13} />
                          ) : (
                            <Unlock size={13} />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
                          onClick={() =>
                            handleDelete(
                              pref.courseId,
                              pref.startTime,
                              pref.endTime,
                            )
                          }
                          title="Eliminar preferencia"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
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
        <TimePreferenceModal
          courses={courses ?? []}
          editTarget={editTarget}
          onClose={() => setFormOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
