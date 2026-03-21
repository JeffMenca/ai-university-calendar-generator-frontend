"use client";

import { Suspense, useState, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  GraduationCap,
  Layers,
  BookOpen,
  Users,
  Building2,
  Upload,
  Plus,
  RefreshCw,
  Link2,
  Settings,
  Clock,
  Power,
  Save,
} from "lucide-react";
import type { ReactNode } from "react";

import EntityTable, { type TableColumn } from "./EntityTable";
import EntityForm from "./EntityForm";
import CsvUploadZone from "./CsvUploadZone";
import ProfessorCourseMatrix from "./ProfessorCourseMatrix";
import CourseRoomPreferences from "./CourseRoomPreferences";
import CourseTimePreferences from "./CourseTimePreferences";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/useAsyncData";
import { dataService } from "@/services/data.service";
import type { Career, Area, Course, Professor, Room } from "@/types/entities";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TabId =
  | "careers"
  | "areas"
  | "courses"
  | "professors"
  | "rooms"
  | "assignments"
  | "preferences"
  | "time-prefs";

interface TabConfig {
  id: TabId;
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
}

const TABS: TabConfig[] = [
  { id: "careers", label: "Carreras", Icon: GraduationCap },
  { id: "areas", label: "Áreas", Icon: Layers },
  { id: "courses", label: "Cursos", Icon: BookOpen },
  { id: "professors", label: "Docentes", Icon: Users },
  { id: "rooms", label: "Salones", Icon: Building2 },
  { id: "assignments", label: "Asignaciones", Icon: Link2 },
  { id: "preferences", label: "Salón Pref.", Icon: Settings },
  { id: "time-prefs", label: "Horarios", Icon: Clock },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function BoolBadge({
  value,
  trueLabel,
  falseLabel,
  trueVariant = "success",
  falseVariant = "outline",
}: {
  value: boolean;
  trueLabel: string;
  falseLabel: string;
  trueVariant?: "success" | "lab" | "default";
  falseVariant?: "outline" | "danger";
}): ReactNode {
  return (
    <Badge variant={value ? trueVariant : falseVariant}>
      {value ? trueLabel : falseLabel}
    </Badge>
  );
}

function SemesterDot({ semester }: { semester: number }): ReactNode {
  return (
    <span className="inline-flex items-center justify-center h-6 w-6 bg-[#EA580C] text-white text-xs font-black">
      {semester}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Per-entity tab content components
// ---------------------------------------------------------------------------

function CareersTabContent() {
  const { status, data, error, refetch } = useAsyncData<Career[]>(
    dataService.getCareers,
  );
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Career | undefined>(undefined);
  const [csvOpen, setCsvOpen] = useState(false);

  const handleDelete = useCallback((id: number) => {
    setDeletedIds((prev) => new Set([...prev, id]));
    void dataService.deleteCareer(id);
  }, []);

  const handleEdit = useCallback((row: Career) => {
    setEditTarget(row);
    setFormOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setDeletedIds(new Set());
    refetch();
  }, [refetch]);

  const columns: TableColumn<Career>[] = [
    { key: "id", label: "ID", width: "60px", render: (r) => r.id },
    { key: "name", label: "Nombre", render: (r) => r.name },
  ];

  const visible = (data ?? []).filter((r) => !deletedIds.has(r.id));

  return (
    <>
      <TabShell
        count={visible.length}
        onRefetch={refetch}
        onNew={() => {
          setEditTarget(undefined);
          setFormOpen(true);
        }}
        onCsv={() => setCsvOpen(true)}
      >
        <EntityTable
          columns={columns}
          data={visible}
          isLoading={status === "loading"}
          error={
            status === "error" ? (error ?? "Error al cargar carreras") : null
          }
          onDelete={handleDelete}
          onEdit={handleEdit}
          emptyMessage="No hay carreras registradas."
        />
      </TabShell>
      <EntityForm
        entity="careers"
        initialData={editTarget}
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleSuccess}
      />
      <CsvUploadZone
        entity="careers"
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

function AreasTabContent() {
  const { status, data, error, refetch } = useAsyncData<Area[]>(
    dataService.getAreas,
  );
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Area | undefined>(undefined);
  const [csvOpen, setCsvOpen] = useState(false);

  const handleDelete = useCallback((id: number) => {
    setDeletedIds((prev) => new Set([...prev, id]));
    void dataService.deleteArea(id);
  }, []);

  const handleEdit = useCallback((row: Area) => {
    setEditTarget(row);
    setFormOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setDeletedIds(new Set());
    refetch();
  }, [refetch]);

  const columns: TableColumn<Area>[] = [
    { key: "id", label: "ID", width: "60px", render: (r) => r.id },
    { key: "name", label: "Nombre", render: (r) => r.name },
  ];

  const visible = (data ?? []).filter((r) => !deletedIds.has(r.id));

  return (
    <>
      <TabShell
        count={visible.length}
        onRefetch={refetch}
        onNew={() => {
          setEditTarget(undefined);
          setFormOpen(true);
        }}
        onCsv={() => setCsvOpen(true)}
      >
        <EntityTable
          columns={columns}
          data={visible}
          isLoading={status === "loading"}
          error={status === "error" ? (error ?? "Error al cargar áreas") : null}
          onDelete={handleDelete}
          onEdit={handleEdit}
          emptyMessage="No hay áreas registradas."
        />
      </TabShell>
      <EntityForm
        entity="areas"
        initialData={editTarget}
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleSuccess}
      />
      <CsvUploadZone
        entity="areas"
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

function CoursesTabContent() {
  const { status, data, error, refetch } = useAsyncData<Course[]>(
    dataService.getCourses,
  );
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Course | undefined>(undefined);
  const [csvOpen, setCsvOpen] = useState(false);
  const [schedulingOverrides, setSchedulingOverrides] = useState<
    Map<number, boolean>
  >(new Map());
  const [isSaving, setIsSaving] = useState(false);

  const handleDelete = useCallback((id: number) => {
    setDeletedIds((prev) => new Set([...prev, id]));
    void dataService.deleteCourse(id);
  }, []);

  const handleEdit = useCallback((row: Course) => {
    setEditTarget(row);
    setFormOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setDeletedIds(new Set());
    refetch();
  }, [refetch]);

  const handleToggleScheduling = useCallback(
    (id: number, currentEnabled: boolean) => {
      setSchedulingOverrides((prev) => new Map(prev).set(id, !currentEnabled));
    },
    [],
  );

  const handleSaveScheduling = useCallback(async () => {
    if (schedulingOverrides.size === 0) return;
    setIsSaving(true);
    const enableIds: number[] = [];
    const disableIds: number[] = [];
    schedulingOverrides.forEach((enabled, id) => {
      (enabled ? enableIds : disableIds).push(id);
    });
    try {
      const calls: Promise<void>[] = [];
      if (enableIds.length > 0)
        calls.push(
          dataService.bulkSetSchedulingStatus("courses", enableIds, true),
        );
      if (disableIds.length > 0)
        calls.push(
          dataService.bulkSetSchedulingStatus("courses", disableIds, false),
        );
      await Promise.all(calls);
      setSchedulingOverrides(new Map());
      refetch();
    } finally {
      setIsSaving(false);
    }
  }, [schedulingOverrides, refetch]);

  const columns: TableColumn<Course>[] = [
    { key: "code", label: "Código", width: "90px", render: (r) => r.code },
    { key: "name", label: "Nombre", render: (r) => r.name },
    {
      key: "semester",
      label: "Sem.",
      width: "60px",
      render: (r) => <SemesterDot semester={r.semester} />,
    },
    {
      key: "section",
      label: "Secc.",
      width: "60px",
      render: (r) => (
        <span className="font-mono font-bold text-xs">{r.section}</span>
      ),
    },
    {
      key: "isMandatory",
      label: "Tipo",
      width: "110px",
      render: (r) => (
        <BoolBadge
          value={r.isMandatory}
          trueLabel="Obligatorio"
          falseLabel="Electivo"
          trueVariant="default"
        />
      ),
    },
    {
      key: "hasLab",
      label: "Lab",
      width: "90px",
      render: (r) => (
        <BoolBadge
          value={r.hasLab}
          trueLabel="Con Lab"
          falseLabel="Sin Lab"
          trueVariant="lab"
        />
      ),
    },
    {
      key: "scheduling",
      label: "AG",
      width: "80px",
      render: (r) => {
        const enabled = schedulingOverrides.has(r.id)
          ? schedulingOverrides.get(r.id)!
          : (r.enabledForScheduling ?? true);
        return (
          <button
            type="button"
            title={enabled ? "Deshabilitar para AG" : "Habilitar para AG"}
            onClick={() => handleToggleScheduling(r.id, enabled)}
            className="flex items-center gap-1 group"
          >
            <Power
              size={12}
              className={
                enabled
                  ? "text-[#00E676] group-hover:text-[#FF5252]"
                  : "text-(--fg-muted) group-hover:text-[#00E676]"
              }
            />
            <Badge variant={enabled ? "success" : "outline"}>
              {enabled ? "On" : "Off"}
            </Badge>
          </button>
        );
      },
    },
  ];

  const visible = (data ?? []).filter((r) => !deletedIds.has(r.id));

  return (
    <>
      <TabShell
        count={visible.length}
        onRefetch={refetch}
        onNew={() => {
          setEditTarget(undefined);
          setFormOpen(true);
        }}
        onCsv={() => setCsvOpen(true)}
        onSave={() => void handleSaveScheduling()}
        isSaving={isSaving}
        pendingChanges={schedulingOverrides.size}
      >
        <EntityTable
          columns={columns}
          data={visible}
          isLoading={status === "loading"}
          error={
            status === "error" ? (error ?? "Error al cargar cursos") : null
          }
          onDelete={handleDelete}
          onEdit={handleEdit}
          emptyMessage="No hay cursos registrados."
        />
      </TabShell>
      <EntityForm
        entity="courses"
        initialData={editTarget}
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleSuccess}
      />
      <CsvUploadZone
        entity="courses"
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

function ProfessorsTabContent() {
  const { status, data, error, refetch } = useAsyncData<Professor[]>(
    dataService.getProfessors,
  );
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Professor | undefined>(
    undefined,
  );
  const [csvOpen, setCsvOpen] = useState(false);
  const [schedulingOverrides, setSchedulingOverrides] = useState<
    Map<number, boolean>
  >(new Map());
  const [isSaving, setIsSaving] = useState(false);

  const handleDelete = useCallback((id: number) => {
    setDeletedIds((prev) => new Set([...prev, id]));
    void dataService.deleteProfessor(id);
  }, []);

  const handleEdit = useCallback((row: Professor) => {
    setEditTarget(row);
    setFormOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setDeletedIds(new Set());
    refetch();
  }, [refetch]);

  const handleToggleScheduling = useCallback(
    (id: number, currentEnabled: boolean) => {
      setSchedulingOverrides((prev) => new Map(prev).set(id, !currentEnabled));
    },
    [],
  );

  const handleSaveScheduling = useCallback(async () => {
    if (schedulingOverrides.size === 0) return;
    setIsSaving(true);
    const enableIds: number[] = [];
    const disableIds: number[] = [];
    schedulingOverrides.forEach((enabled, id) => {
      (enabled ? enableIds : disableIds).push(id);
    });
    try {
      const calls: Promise<void>[] = [];
      if (enableIds.length > 0)
        calls.push(
          dataService.bulkSetSchedulingStatus("professors", enableIds, true),
        );
      if (disableIds.length > 0)
        calls.push(
          dataService.bulkSetSchedulingStatus("professors", disableIds, false),
        );
      await Promise.all(calls);
      setSchedulingOverrides(new Map());
      refetch();
    } finally {
      setIsSaving(false);
    }
  }, [schedulingOverrides, refetch]);

  const columns: TableColumn<Professor>[] = [
    {
      key: "staffId",
      label: "Código",
      width: "80px",
      render: (r) => (
        <span className="font-mono font-bold text-xs text-[#EA580C]">
          {r.staffId}
        </span>
      ),
    },
    { key: "name", label: "Nombre", render: (r) => r.name },
    {
      key: "entryTime",
      label: "Entrada",
      width: "90px",
      render: (r) => (
        <span className="font-mono text-xs text-(--fg-muted)">
          {r.entryTime}
        </span>
      ),
    },
    {
      key: "exitTime",
      label: "Salida",
      width: "90px",
      render: (r) => (
        <span className="font-mono text-xs text-(--fg-muted)">
          {r.exitTime}
        </span>
      ),
    },
    {
      key: "scheduling",
      label: "AG",
      width: "80px",
      render: (r) => {
        const enabled = schedulingOverrides.has(r.id)
          ? schedulingOverrides.get(r.id)!
          : (r.enabledForScheduling ?? true);
        return (
          <button
            type="button"
            title={enabled ? "Deshabilitar para AG" : "Habilitar para AG"}
            onClick={() => handleToggleScheduling(r.id, enabled)}
            className="flex items-center gap-1 group"
          >
            <Power
              size={12}
              className={
                enabled
                  ? "text-[#00E676] group-hover:text-[#FF5252]"
                  : "text-(--fg-muted) group-hover:text-[#00E676]"
              }
            />
            <Badge variant={enabled ? "success" : "outline"}>
              {enabled ? "On" : "Off"}
            </Badge>
          </button>
        );
      },
    },
  ];

  const visible = (data ?? []).filter((r) => !deletedIds.has(r.id));

  return (
    <>
      <TabShell
        count={visible.length}
        onRefetch={refetch}
        onNew={() => {
          setEditTarget(undefined);
          setFormOpen(true);
        }}
        onCsv={() => setCsvOpen(true)}
        onSave={() => void handleSaveScheduling()}
        isSaving={isSaving}
        pendingChanges={schedulingOverrides.size}
      >
        <EntityTable
          columns={columns}
          data={visible}
          isLoading={status === "loading"}
          error={
            status === "error" ? (error ?? "Error al cargar docentes") : null
          }
          onDelete={handleDelete}
          onEdit={handleEdit}
          emptyMessage="No hay docentes registrados."
        />
      </TabShell>
      <EntityForm
        entity="professors"
        initialData={editTarget}
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleSuccess}
      />
      <CsvUploadZone
        entity="professors"
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

function RoomsTabContent() {
  const { status, data, error, refetch } = useAsyncData<Room[]>(
    dataService.getRooms,
  );
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Room | undefined>(undefined);
  const [csvOpen, setCsvOpen] = useState(false);

  const handleDelete = useCallback((id: number) => {
    setDeletedIds((prev) => new Set([...prev, id]));
    void dataService.deleteRoom(id);
  }, []);

  const handleEdit = useCallback((row: Room) => {
    setEditTarget(row);
    setFormOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setDeletedIds(new Set());
    refetch();
  }, [refetch]);

  const columns: TableColumn<Room>[] = [
    { key: "name", label: "Nombre", render: (r) => r.name },
    {
      key: "capacity",
      label: "Capacidad",
      width: "90px",
      render: (r) => <span className="font-bold text-sm">{r.capacity}</span>,
    },
    {
      key: "isLab",
      label: "Tipo",
      width: "90px",
      render: (r) => (
        <BoolBadge
          value={r.isLab}
          trueLabel="Lab"
          falseLabel="Teoría"
          trueVariant="lab"
        />
      ),
    },
    {
      key: "morning",
      label: "Mañana",
      width: "90px",
      render: (r) => (
        <BoolBadge
          value={r.morningEligible}
          trueLabel="Sí"
          falseLabel="No"
          trueVariant="success"
          falseVariant="outline"
        />
      ),
    },
    {
      key: "afternoon",
      label: "Tarde",
      width: "90px",
      render: (r) => (
        <BoolBadge
          value={r.afternoonEligible}
          trueLabel="Sí"
          falseLabel="No"
          trueVariant="success"
          falseVariant="outline"
        />
      ),
    },
  ];

  const visible = (data ?? []).filter((r) => !deletedIds.has(r.id));

  return (
    <>
      <TabShell
        count={visible.length}
        onRefetch={refetch}
        onNew={() => {
          setEditTarget(undefined);
          setFormOpen(true);
        }}
        onCsv={() => setCsvOpen(true)}
      >
        <EntityTable
          columns={columns}
          data={visible}
          isLoading={status === "loading"}
          error={
            status === "error" ? (error ?? "Error al cargar salones") : null
          }
          onDelete={handleDelete}
          onEdit={handleEdit}
          emptyMessage="No hay salones registrados."
        />
      </TabShell>
      <EntityForm
        entity="rooms"
        initialData={editTarget}
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleSuccess}
      />
      <CsvUploadZone
        entity="rooms"
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Assignments tab — professor-course eligibility matrix + CSV upload
// ---------------------------------------------------------------------------

function AssignmentsTabContent() {
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvKey, setCsvKey] = useState(0);

  const handleCsvSuccess = useCallback(() => {
    setCsvKey((k) => k + 1);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-(--fg)">
            Asignaciones Docente → Curso
          </h3>
          <p className="text-xs text-(--fg-muted) mt-0.5">
            Define qué docentes pueden impartir cada curso y cuáles son
            asignaciones fijas.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setCsvOpen(true)}>
          <Upload size={13} className="mr-1.5" />
          CSV
        </Button>
      </div>
      <ProfessorCourseMatrix key={csvKey} />
      <CsvUploadZone
        entity="professor_course_eligibility"
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={handleCsvSuccess}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab content shell — header row with count + action buttons
// ---------------------------------------------------------------------------

function TabShell({
  count,
  onRefetch,
  onNew,
  onCsv,
  onSave,
  isSaving,
  pendingChanges,
  children,
}: {
  count: number;
  onRefetch: () => void;
  onNew?: () => void;
  onCsv?: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  pendingChanges?: number;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-(--fg-muted)">
          {count} registro{count !== 1 ? "s" : ""}
        </span>
        <div className="flex items-center gap-2">
          {onSave && (pendingChanges ?? 0) > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={onSave}
              disabled={isSaving}
            >
              <Save size={13} className="mr-1.5" />
              {isSaving ? "Guardando..." : `Guardar AG (${pendingChanges})`}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefetch}
            title="Recargar"
          >
            <RefreshCw size={13} className="mr-1.5" />
            Recargar
          </Button>
          <Button variant="secondary" size="sm" onClick={onCsv}>
            <Upload size={13} className="mr-1.5" />
            CSV
          </Button>
          <Button variant="primary" size="sm" onClick={onNew}>
            <Plus size={13} className="mr-1.5" />
            Nuevo
          </Button>
        </div>
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inner component — uses useSearchParams (requires Suspense boundary)
// ---------------------------------------------------------------------------

function EntityTabsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const activeTab = (searchParams.get("tab") ?? "careers") as TabId;

  const setTab = (tab: TabId) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="border-2 border-(--border) bg-(--bg-surface) neo-shadow-lg rounded-3xl overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b-2 border-(--border) overflow-x-auto">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={[
                "flex items-center gap-2 px-5 py-3 text-xs font-black uppercase tracking-wider transition-colors shrink-0",
                "border-b-2 -mb-0.75",
                isActive
                  ? "border-[#EA580C] text-[#EA580C] bg-[#EA580C]/5"
                  : "border-transparent text-(--fg-muted) hover:text-(--fg) hover:bg-(--bg-muted)",
              ].join(" ")}
            >
              <Icon size={14} className="shrink-0" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="p-5">
        {activeTab === "careers" && <CareersTabContent />}
        {activeTab === "areas" && <AreasTabContent />}
        {activeTab === "courses" && <CoursesTabContent />}
        {activeTab === "professors" && <ProfessorsTabContent />}
        {activeTab === "rooms" && <RoomsTabContent />}
        {activeTab === "assignments" && <AssignmentsTabContent />}
        {activeTab === "preferences" && (
          <div className="flex flex-col gap-3">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-(--fg)">
                Preferencias de Salón por Curso
              </h3>
              <p className="text-xs text-(--fg-muted) mt-0.5">
                Asigna el salón preferido para cada curso. Las asignaciones
                fijas serán respetadas por el AG.
              </p>
            </div>
            <CourseRoomPreferences />
          </div>
        )}
        {activeTab === "time-prefs" && (
          <div className="flex flex-col gap-3">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-(--fg)">
                Preferencias Horarias por Curso
              </h3>
              <p className="text-xs text-(--fg-muted) mt-0.5">
                Define ventanas horarias permitidas para cada curso. Las
                preferencias fijas serán respetadas por el AG.
              </p>
            </div>
            <CourseTimePreferences />
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Suspense fallback — Neo-Brutalist skeleton
// ---------------------------------------------------------------------------

function TabsSkeleton() {
  return (
    <div className="border-2 border-(--border) bg-(--bg-surface) neo-shadow-lg animate-pulse rounded-3xl overflow-hidden">
      <div className="flex border-b-2 border-(--border)">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 w-24 mx-1 mt-1 bg-(--bg-muted)" />
        ))}
      </div>
      <div className="p-5 space-y-3">
        <div className="h-8 w-48 bg-(--bg-muted)" />
        <div className="h-64 w-full bg-(--bg-muted)" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Public export — self-contained with internal Suspense boundary
// ---------------------------------------------------------------------------

export default function EntityTabs() {
  return (
    <Suspense fallback={<TabsSkeleton />}>
      <EntityTabsInner />
    </Suspense>
  );
}
