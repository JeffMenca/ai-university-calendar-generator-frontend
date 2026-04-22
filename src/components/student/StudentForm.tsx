"use client";

import { useForm, Controller } from "react-hook-form";
import { X, Save, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { pensumService } from "@/services/pensum.service";
import { studentService } from "@/services/student.service";
import type { Student, CreateStudentDto } from "@/types/student";
import type { Career } from "@/types/entities";
import type { Pensum } from "@/types/pensum";

interface StudentFormProps {
  initialData?: Student;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && (
        <p className="text-xs font-bold text-[#FF5252] uppercase">{error}</p>
      )}
    </div>
  );
}

export default function StudentForm({
  initialData,
  isOpen,
  onClose,
  onSuccess,
}: StudentFormProps) {
  const isNew = !initialData;
  const title = isNew ? "Nuevo Estudiante" : "Editar Estudiante";

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateStudentDto>({
    defaultValues: initialData
      ? {
          carnet: initialData.carnet,
          name: initialData.name,
          careerId: initialData.careerId,
          pensumId: initialData.pensumId,
          entryYear: initialData.entryYear,
          email: initialData.email ?? "",
        }
      : {
          carnet: "",
          name: "",
          careerId: 0,
          pensumId: 0,
          entryYear: new Date().getFullYear(),
          email: "",
        },
  });

  const { data: careers } = useAsyncData<Career[]>(dataService.getCareers);
  const { data: pensums } = useAsyncData<Pensum[]>(pensumService.getPensums);

  const onSubmit = async (data: CreateStudentDto) => {
    if (initialData) {
      await studentService.updateStudent(initialData.id, data);
    } else {
      await studentService.createStudent(data);
    }
    onSuccess();
    onClose();
  };

  const formKey = initialData ? `edit-${initialData.id}` : "new";

  return (
    <div
      aria-hidden={!isOpen}
      className={[
        "fixed inset-0 z-50 transition-opacity duration-200",
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none",
      ].join(" ")}
    >
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div
        className={[
          "absolute right-0 top-0 h-full w-full max-w-[480px] flex flex-col",
          "bg-(--bg-surface) border-l-2 border-(--border)",
          "transition-transform duration-200",
          isOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border) shrink-0">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
              estudiantes
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center h-8 w-8 border-2 border-(--border) rounded-2xl neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all text-(--fg)"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <form
            key={formKey}
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Carnet" error={errors.carnet?.message}>
                <Input
                  {...register("carnet", {
                    required: "El carnet es obligatorio",
                    maxLength: { value: 20, message: "Máx. 20 caracteres" },
                  })}
                  placeholder="e.g. 202100123"
                  className="font-mono"
                  autoFocus
                  disabled={!!initialData}
                />
              </FormField>
              <FormField
                label="Año de Ingreso"
                error={errors.entryYear?.message}
              >
                <Input
                  type="number"
                  {...register("entryYear", {
                    required: "Obligatorio",
                    valueAsNumber: true,
                    min: { value: 1900, message: "Mín 1900" },
                    max: { value: 2100, message: "Máx 2100" },
                  })}
                />
              </FormField>
            </div>

            <FormField label="Nombre Completo" error={errors.name?.message}>
              <Input
                {...register("name", {
                  required: "El nombre es obligatorio",
                  maxLength: { value: 200, message: "Máx. 200 caracteres" },
                })}
                placeholder="e.g. Juan Carlos Lopez"
              />
            </FormField>

            <FormField label="Correo" error={errors.email?.message}>
              <Input
                type="email"
                {...register("email")}
                placeholder="e.g. juan@cunoc.edu.gt"
              />
            </FormField>

            <FormField label="Carrera" error={errors.careerId?.message}>
              <Controller
                control={control}
                name="careerId"
                rules={{
                  validate: (v) => v > 0 || "Selecciona una carrera",
                }}
                render={({ field }) => (
                  <Select
                    value={field.value > 0 ? field.value.toString() : ""}
                    onValueChange={(v) => field.onChange(parseInt(v, 10))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una carrera" />
                    </SelectTrigger>
                    <SelectContent>
                      {(careers ?? []).map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>

            <FormField label="Pensum" error={errors.pensumId?.message}>
              <Controller
                control={control}
                name="pensumId"
                rules={{
                  validate: (v) => v > 0 || "Selecciona un pensum",
                }}
                render={({ field }) => (
                  <Select
                    value={field.value > 0 ? field.value.toString() : ""}
                    onValueChange={(v) => field.onChange(parseInt(v, 10))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un pensum" />
                    </SelectTrigger>
                    <SelectContent>
                      {(pensums ?? []).map((p) => (
                        <SelectItem key={p.id} value={p.id.toString()}>
                          {p.name} ({p.year})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>

            <div className="flex gap-3 pt-4 border-t-2 border-(--border)">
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
    </div>
  );
}
