"use client";

import { useForm, Controller } from "react-hook-form";
import { X, Save, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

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
import type { Career, Area, Course, Professor, Room } from "@/types/entities";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EntityFormTabId =
  | "careers"
  | "areas"
  | "courses"
  | "professors"
  | "rooms";

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function normalizeTimeToHourMinute(
  value: string | undefined,
  fallback: string,
): string {
  if (!value) {
    return fallback;
  }

  const trimmedValue = value.trim();
  if (TIME_24H_REGEX.test(trimmedValue)) {
    return trimmedValue;
  }

  const extractedTime = trimmedValue.match(
    /(?:^|T)([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.\d+)?)?/,
  );
  if (extractedTime) {
    return `${extractedTime[1]}:${extractedTime[2]}`;
  }

  return fallback;
}

export interface EntityFormProps {
  entity: EntityFormTabId;
  initialData?: Career | Area | Course | Professor | Room;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface SubFormProps<T> {
  initialData?: T;
  onClose: () => void;
  onSuccess: () => void;
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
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

function CheckboxField({
  label,
  id,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-center gap-2.5 cursor-pointer select-none"
    >
      <input
        id={id}
        type="checkbox"
        className="h-4 w-4 border-2 border-(--border) accent-[#EA580C] cursor-pointer"
        {...props}
      />
      <span className="text-xs font-bold uppercase tracking-wider text-(--fg)">
        {label}
      </span>
    </label>
  );
}

function FormActions({
  isSubmitting,
  onClose,
  isNew,
}: {
  isSubmitting: boolean;
  onClose: () => void;
  isNew: boolean;
}) {
  return (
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
  );
}

// ---------------------------------------------------------------------------
// Career form
// ---------------------------------------------------------------------------

type CareerFormData = { name: string };

function CareerFormFields({
  initialData,
  onClose,
  onSuccess,
}: SubFormProps<Career>) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CareerFormData>({
    defaultValues: { name: initialData?.name ?? "" },
  });

  const onSubmit = async (data: CareerFormData) => {
    if (initialData) {
      await dataService.updateCareer(initialData.id, data);
    } else {
      await dataService.createCareer(data);
    }
    onSuccess();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <FormField label="Nombre de la Carrera" error={errors.name?.message}>
        <Input
          {...register("name", { required: "El nombre es requerido" })}
          placeholder="Ej. Ingeniería en Sistemas"
          autoFocus
        />
      </FormField>
      <FormActions
        isSubmitting={isSubmitting}
        onClose={onClose}
        isNew={!initialData}
      />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Area form
// ---------------------------------------------------------------------------

type AreaFormData = { name: string };

function AreaFormFields({
  initialData,
  onClose,
  onSuccess,
}: SubFormProps<Area>) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AreaFormData>({
    defaultValues: { name: initialData?.name ?? "" },
  });

  const onSubmit = async (data: AreaFormData) => {
    if (initialData) {
      await dataService.updateArea(initialData.id, data);
    } else {
      await dataService.createArea(data);
    }
    onSuccess();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <FormField label="Nombre del Área" error={errors.name?.message}>
        <Input
          {...register("name", { required: "El nombre es requerido" })}
          placeholder="Ej. Área Profesional"
          autoFocus
        />
      </FormField>
      <FormActions
        isSubmitting={isSubmitting}
        onClose={onClose}
        isNew={!initialData}
      />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Professor form
// ---------------------------------------------------------------------------

type ProfessorFormData = {
  name: string;
  staffId: string;
  entryTime: string;
  exitTime: string;
};

function ProfessorFormFields({
  initialData,
  onClose,
  onSuccess,
}: SubFormProps<Professor>) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfessorFormData>({
    defaultValues: {
      name: initialData?.name ?? "",
      staffId: initialData?.staffId ?? "",
      entryTime: normalizeTimeToHourMinute(initialData?.entryTime, "07:00"),
      exitTime: normalizeTimeToHourMinute(initialData?.exitTime, "13:00"),
    },
  });

  const onSubmit = async (data: ProfessorFormData) => {
    const normalizedPayload: ProfessorFormData = {
      ...data,
      entryTime: normalizeTimeToHourMinute(data.entryTime, "07:00"),
      exitTime: normalizeTimeToHourMinute(data.exitTime, "13:00"),
    };

    if (initialData) {
      await dataService.updateProfessor(initialData.id, normalizedPayload);
    } else {
      await dataService.createProfessor(normalizedPayload);
    }
    onSuccess();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <FormField label="Nombre Completo" error={errors.name?.message}>
        <Input
          {...register("name", { required: "El nombre es requerido" })}
          placeholder="Ej. Ing. Juan García"
          autoFocus
        />
      </FormField>
      <FormField label="Código de Catedrático" error={errors.staffId?.message}>
        <Input
          {...register("staffId", { required: "El código es requerido" })}
          placeholder="Ej. P-007"
          className="font-mono"
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Hora de Entrada" error={errors.entryTime?.message}>
          <Input
            type="time"
            {...register("entryTime", {
              required: "Requerido",
              pattern: {
                value: TIME_24H_REGEX,
                message: "Usa formato HH:mm",
              },
            })}
            className="font-mono"
          />
        </FormField>
        <FormField label="Hora de Salida" error={errors.exitTime?.message}>
          <Input
            type="time"
            {...register("exitTime", {
              required: "Requerido",
              pattern: {
                value: TIME_24H_REGEX,
                message: "Usa formato HH:mm",
              },
            })}
            className="font-mono"
          />
        </FormField>
      </div>
      <FormActions
        isSubmitting={isSubmitting}
        onClose={onClose}
        isNew={!initialData}
      />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Room form
// ---------------------------------------------------------------------------

type RoomFormData = {
  name: string;
  capacity: number;
  isLab: boolean;
  morningEligible: boolean;
  afternoonEligible: boolean;
  labEnabledForTheory: boolean;
};

function RoomFormFields({
  initialData,
  onClose,
  onSuccess,
}: SubFormProps<Room>) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormData>({
    defaultValues: {
      name: initialData?.name ?? "",
      capacity: initialData?.capacity ?? 30,
      isLab: initialData?.isLab ?? false,
      morningEligible: initialData?.morningEligible ?? true,
      afternoonEligible: initialData?.afternoonEligible ?? true,
      labEnabledForTheory: initialData?.labEnabledForTheory ?? false,
    },
  });

  const onSubmit = async (data: RoomFormData) => {
    if (initialData) {
      await dataService.updateRoom(initialData.id, data);
    } else {
      await dataService.createRoom(data);
    }
    onSuccess();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <FormField label="Nombre del Salón" error={errors.name?.message}>
        <Input
          {...register("name", { required: "El nombre es requerido" })}
          placeholder="Ej. Salón S-301"
          autoFocus
        />
      </FormField>
      <FormField
        label="Capacidad (estudiantes)"
        error={errors.capacity?.message}
      >
        <Input
          type="number"
          min={1}
          max={500}
          {...register("capacity", {
            required: "Requerido",
            valueAsNumber: true,
            min: { value: 1, message: "Mínimo 1" },
          })}
        />
      </FormField>
      <div className="flex flex-col gap-3 p-4 border-2 border-(--border-muted)">
        <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted)">
          Atributos
        </p>
        <CheckboxField
          id="isLab"
          label="Es Laboratorio"
          {...register("isLab")}
        />
        <CheckboxField
          id="morningEligible"
          label="Disponible en Mañana"
          {...register("morningEligible")}
        />
        <CheckboxField
          id="afternoonEligible"
          label="Disponible en Tarde"
          {...register("afternoonEligible")}
        />
        <CheckboxField
          id="labEnabledForTheory"
          label="Lab habilitado para Teoría"
          {...register("labEnabledForTheory")}
        />
      </div>
      <FormActions
        isSubmitting={isSubmitting}
        onClose={onClose}
        isNew={!initialData}
      />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Course form (most complex — needs Career + Area selects)
// ---------------------------------------------------------------------------

type CourseFormData = {
  name: string;
  code: string;
  careerId: number;
  areaId: number;
  semester: number;
  section: string;
  isMandatory: boolean;
  morningEligible: boolean;
  afternoonEligible: boolean;
  hasLab: boolean;
  maxSections: number;
  assignedStudents: number;
};

function CourseFormFields({
  initialData,
  onClose,
  onSuccess,
}: SubFormProps<Course>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormData>({
    defaultValues: initialData
      ? {
          name: initialData.name,
          code: initialData.code,
          careerId: initialData.careerId,
          areaId: initialData.areaId,
          semester: initialData.semester,
          section: initialData.section,
          isMandatory: initialData.isMandatory,
          morningEligible: initialData.morningEligible,
          afternoonEligible: initialData.afternoonEligible,
          hasLab: initialData.hasLab,
          maxSections: initialData.maxSections,
          assignedStudents: initialData.assignedStudents,
        }
      : {
          name: "",
          code: "",
          careerId: 0,
          areaId: 0,
          semester: 1,
          section: "A",
          isMandatory: true,
          morningEligible: true,
          afternoonEligible: true,
          hasLab: false,
          maxSections: 2,
          assignedStudents: 30,
        },
  });

  const { data: careers } = useAsyncData<Career[]>(dataService.getCareers);
  const { data: areas } = useAsyncData<Area[]>(dataService.getAreas);

  const onSubmit = async (data: CourseFormData) => {
    if (initialData) {
      await dataService.updateCourse(initialData.id, data);
    } else {
      await dataService.createCourse(data);
    }
    onSuccess();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Nombre del Curso" error={errors.name?.message}>
          <Input
            {...register("name", { required: "Requerido" })}
            placeholder="Ej. Matemática 1"
            autoFocus
          />
        </FormField>
        <FormField label="Código" error={errors.code?.message}>
          <Input
            {...register("code", { required: "Requerido" })}
            placeholder="Ej. MAT101"
            className="font-mono uppercase"
          />
        </FormField>
      </div>

      <FormField label="Carrera" error={errors.careerId?.message}>
        <Controller
          control={control}
          name="careerId"
          rules={{ validate: (v) => v > 0 || "Selecciona una carrera" }}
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

      <FormField label="Área" error={errors.areaId?.message}>
        <Controller
          control={control}
          name="areaId"
          rules={{ validate: (v) => v > 0 || "Selecciona un área" }}
          render={({ field }) => (
            <Select
              value={field.value > 0 ? field.value.toString() : ""}
              onValueChange={(v) => field.onChange(parseInt(v, 10))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un área" />
              </SelectTrigger>
              <SelectContent>
                {(areas ?? []).map((a) => (
                  <SelectItem key={a.id} value={a.id.toString()}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </FormField>

      <div className="grid grid-cols-3 gap-4">
        <FormField label="Semestre" error={errors.semester?.message}>
          <Input
            type="number"
            min={1}
            max={10}
            {...register("semester", {
              required: true,
              valueAsNumber: true,
              min: 1,
              max: 10,
            })}
          />
        </FormField>
        <FormField label="Sección" error={errors.section?.message}>
          <Input
            {...register("section", { required: true })}
            placeholder="A"
            className="font-mono uppercase"
          />
        </FormField>
        <FormField label="Máx. Secc.">
          <Input
            type="number"
            min={1}
            max={10}
            {...register("maxSections", { valueAsNumber: true, min: 1 })}
          />
        </FormField>
      </div>

      <FormField label="Estudiantes Asignados">
        <Input
          type="number"
          min={1}
          max={500}
          {...register("assignedStudents", {
            valueAsNumber: true,
            min: { value: 1, message: "Mínimo 1" },
          })}
        />
      </FormField>

      <div className="flex flex-col gap-3 p-4 border-2 border-(--border-muted)">
        <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted)">
          Atributos
        </p>
        <CheckboxField
          id="isMandatory"
          label="Curso Obligatorio"
          {...register("isMandatory")}
        />
        <CheckboxField
          id="morningEligible"
          label="Disponible Mañana"
          {...register("morningEligible")}
        />
        <CheckboxField
          id="afternoonEligible"
          label="Disponible Tarde"
          {...register("afternoonEligible")}
        />
        <CheckboxField
          id="hasLab"
          label="Tiene Laboratorio"
          {...register("hasLab")}
        />
      </div>

      <FormActions
        isSubmitting={isSubmitting}
        onClose={onClose}
        isNew={!initialData}
      />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Slide-over shell
// ---------------------------------------------------------------------------

const ENTITY_LABELS: Record<EntityFormTabId, string> = {
  careers: "Carrera",
  areas: "Área",
  courses: "Curso",
  professors: "Docente",
  rooms: "Salón",
};

export default function EntityForm({
  entity,
  initialData,
  isOpen,
  onClose,
  onSuccess,
}: EntityFormProps) {
  const isNew = !initialData;
  const label = ENTITY_LABELS[entity];
  const title = isNew ? `Nuevo ${label}` : `Editar ${label}`;

  // key forces sub-form remount (fresh defaultValues) each time the modal opens
  const formKey = initialData
    ? `edit-${"id" in initialData ? initialData.id : 0}`
    : "new";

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
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      {/* Panel */}
      <div
        className={[
          "absolute right-0 top-0 h-full w-full max-w-[480px] flex flex-col",
          "bg-(--bg-surface) border-l-2 border-(--border)",
          "transition-transform duration-200",
          isOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border) shrink-0">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
              {entity}
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              {title}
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

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {entity === "careers" && (
            <CareerFormFields
              key={formKey}
              initialData={initialData as Career}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}
          {entity === "areas" && (
            <AreaFormFields
              key={formKey}
              initialData={initialData as Area}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}
          {entity === "courses" && (
            <CourseFormFields
              key={formKey}
              initialData={initialData as Course}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}
          {entity === "professors" && (
            <ProfessorFormFields
              key={formKey}
              initialData={initialData as Professor}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}
          {entity === "rooms" && (
            <RoomFormFields
              key={formKey}
              initialData={initialData as Room}
              onClose={onClose}
              onSuccess={onSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
