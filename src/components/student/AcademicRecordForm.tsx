"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { X, Save, Loader2 } from "lucide-react";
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
import { studentService } from "@/services/student.service";
import { dataService } from "@/services/data.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import type { AcademicRecord, AddRecordDto } from "@/types/student";
import type { Course } from "@/types/entities";

interface AcademicRecordFormProps {
  studentId: number;
  record?: AcademicRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormValues {
  courseId: string;
  semesterTaken: string;
  grade: string;
  passed: string;
  isVacationSchool: string;
}

export default function AcademicRecordForm({
  studentId,
  record,
  isOpen,
  onClose,
  onSuccess,
}: AcademicRecordFormProps) {
  const { data: courses } = useAsyncData<Course[]>(
    () => dataService.getCourses(),
    [],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<FormValues>();

  useEffect(() => {
    if (isOpen) {
      reset({
        courseId: record?.courseId ? String(record.courseId) : "",
        semesterTaken: record?.semesterTaken ?? "",
        grade:
          record?.grade !== null && record?.grade !== undefined
            ? String(record.grade)
            : "",
        passed: String(record?.passed ?? false),
        isVacationSchool: String(record?.isVacationSchool ?? false),
      });
    }
  }, [isOpen, record, reset]);

  const onSubmit = async (values: FormValues) => {
    const dto: AddRecordDto = {
      courseId: Number(values.courseId),
      semesterTaken: values.semesterTaken.trim(),
      grade: values.grade !== "" ? Number(values.grade) : null,
      passed: values.passed === "true",
      isVacationSchool: values.isVacationSchool === "true",
    };
    if (record) {
      await studentService.updateAcademicRecord(studentId, record.id, dto);
    } else {
      await studentService.addAcademicRecord(studentId, dto);
    }
    onSuccess();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-md border-2 border-(--border) bg-(--bg-surface) rounded-3xl overflow-hidden"
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border)">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
              Registro Académico
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              {record ? "Editar Registro" : "Agregar Registro"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center h-8 w-8 border-2 border-(--border) rounded-2xl neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all text-(--fg)"
            aria-label="Cerrar"
          >
            <X size={14} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 flex flex-col gap-4"
        >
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
                  disabled={!!record}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar curso..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(courses ?? []).map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.code} — {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.courseId && (
              <p className="text-xs text-[#FF5252] font-bold">
                {errors.courseId.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Semestre (YYYY-1 o YYYY-2)</Label>
            <Input
              placeholder="2025-1"
              {...register("semesterTaken", {
                required: "El semestre es obligatorio",
                pattern: {
                  value: /^\d{4}-[12]$/,
                  message: "Formato: YYYY-1 o YYYY-2",
                },
              })}
            />
            {errors.semesterTaken && (
              <p className="text-xs text-[#FF5252] font-bold">
                {errors.semesterTaken.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Nota (0–100, dejar vacío si N/A)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              max="100"
              placeholder="75.50"
              {...register("grade", {
                min: { value: 0, message: "Mínimo 0" },
                max: { value: 100, message: "Máximo 100" },
              })}
            />
            {errors.grade && (
              <p className="text-xs text-[#FF5252] font-bold">
                {errors.grade.message}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col gap-1.5 flex-1">
              <Label>Resultado</Label>
              <Controller
                name="passed"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Aprobado</SelectItem>
                      <SelectItem value="false">Reprobado</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5 flex-1">
              <Label>Tipo</Label>
              <Controller
                name="isVacationSchool"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">Regular</SelectItem>
                      <SelectItem value="true">
                        Escuela de Vacaciones
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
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
              {record ? "Actualizar" : "Agregar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
