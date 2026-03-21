"use client";

import { useMemo, useState } from "react";
import {
  Lock,
  Unlock,
  Loader2,
  AlertCircle,
  BookOpen,
  Search,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAsyncData } from "@/hooks/useAsyncData";
import { dataService } from "@/services/data.service";
import type { Course, Room, CourseRoomPreference } from "@/types/entities";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PrefState {
  roomId: number | null;
  isFixed: boolean;
}

type PrefMap = Map<number, PrefState>; // keyed by courseId

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CourseRoomPreferences() {
  const {
    status: courseStatus,
    data: courses,
    error: courseError,
  } = useAsyncData<Course[]>(dataService.getCourses);

  const {
    status: roomStatus,
    data: rooms,
    error: roomError,
  } = useAsyncData<Room[]>(dataService.getRooms);

  const { data: existingPrefs } = useAsyncData<CourseRoomPreference[]>(
    dataService.getCourseRoomPreferences,
  );

  const loadedPrefMap = useMemo<PrefMap>(() => {
    const map: PrefMap = new Map();
    for (const p of existingPrefs ?? []) {
      map.set(p.courseId, { roomId: p.roomId, isFixed: p.isFixedAssignment });
    }
    return map;
  }, [existingPrefs]);

  const [prefMap, setPrefMap] = useState<PrefMap | null>(null);
  const [courseFilter, setCourseFilter] = useState("");

  const effectivePrefMap = prefMap ?? loadedPrefMap;

  const isLoading = courseStatus === "loading" || roomStatus === "loading";
  const hasError = courseStatus === "error" || roomStatus === "error";
  const errorMsg = courseError ?? roomError;

  const handleRoomChange = (courseId: number, value: string) => {
    const roomId = value === "__none__" ? null : parseInt(value, 10);
    const current = effectivePrefMap.get(courseId);
    const isFixed = current?.isFixed ?? false;

    setPrefMap((prev) =>
      new Map(prev ?? loadedPrefMap).set(courseId, { roomId, isFixed }),
    );

    if (roomId === null) {
      if (current?.roomId) {
        void dataService.removeCourseRoomPreference(courseId, current.roomId);
      }
    } else if (!current?.roomId) {
      void dataService.createCourseRoomPreference(courseId, roomId, isFixed);
    } else {
      void dataService.updateCourseRoomPreference(courseId, roomId, isFixed);
    }
  };

  const handleToggleFixed = (courseId: number) => {
    const current = effectivePrefMap.get(courseId);
    if (!current?.roomId) return;
    const newFixed = !current.isFixed;
    setPrefMap((prev) =>
      new Map(prev ?? loadedPrefMap).set(courseId, {
        roomId: current.roomId,
        isFixed: newFixed,
      }),
    );
    void dataService.updateCourseRoomPreference(
      courseId,
      current.roomId,
      newFixed,
    );
  };

  const filteredCourses = (courses ?? []).filter(
    (c) =>
      c.name.toLowerCase().includes(courseFilter.toLowerCase()) ||
      c.code.toLowerCase().includes(courseFilter.toLowerCase()),
  );

  const theoryRooms = (rooms ?? []).filter((r) => !r.isLab);
  const labRooms = (rooms ?? []).filter((r) => r.isLab);

  const configuredCount = [...effectivePrefMap.values()].filter(
    (p) => p.roomId !== null,
  ).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20">
        <Loader2 size={24} className="animate-spin text-[#EA580C]" />
        <span className="text-sm font-bold uppercase text-(--fg-muted)">
          Cargando preferencias…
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

  return (
    <div className="flex flex-col gap-4">
      {/* Stats + filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <Badge variant="default">
          {configuredCount} preferencias configuradas
        </Badge>
        <Badge variant="outline">
          {(courses ?? []).length - configuredCount} sin asignar
        </Badge>
        <div className="relative ml-auto w-64">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-(--fg-muted)"
          />
          <Input
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            placeholder="Filtrar cursos…"
            className="pl-8"
          />
        </div>
      </div>

      {/* Table */}
      <div className="border-2 border-(--border) neo-shadow overflow-auto rounded-3xl">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-(--fg) text-(--bg)">
              <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider">
                Curso
              </th>
              <th className="px-4 py-3 text-left font-black text-xs uppercase tracking-wider w-[220px]">
                Salón Preferido
              </th>
              <th className="px-4 py-3 text-center font-black text-xs uppercase tracking-wider w-[100px]">
                Fijo
              </th>
              <th className="px-4 py-3 text-center font-black text-xs uppercase tracking-wider w-[80px]">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredCourses.map((course, rowIdx) => {
              const pref = effectivePrefMap.get(course.id);
              const hasRoom = Boolean(pref?.roomId);
              const isFixed = pref?.isFixed ?? false;

              return (
                <tr
                  key={course.id}
                  className={[
                    "border-b-2 border-(--border-muted) transition-colors hover:bg-(--bg-muted)",
                    rowIdx % 2 === 0 ? "bg-(--bg-surface)" : "bg-(--bg)",
                  ].join(" ")}
                >
                  {/* Course info */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <BookOpen
                        size={13}
                        className={
                          course.hasLab ? "text-[#00E5FF]" : "text-(--fg-muted)"
                        }
                      />
                      <div>
                        <p className="font-bold text-(--fg) leading-tight">
                          {course.name}
                        </p>
                        <p className="font-mono text-xs text-[#EA580C]">
                          {course.code}
                        </p>
                      </div>
                      {course.hasLab && (
                        <Badge variant="lab" className="ml-1">
                          Lab
                        </Badge>
                      )}
                    </div>
                  </td>

                  {/* Room select */}
                  <td className="px-4 py-3">
                    <Select
                      value={pref?.roomId?.toString() ?? "__none__"}
                      onValueChange={(v) => handleRoomChange(course.id, v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sin preferencia" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">
                          Sin preferencia
                        </SelectItem>
                        {theoryRooms.length > 0 && (
                          <>
                            <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
                              Salones Teoría
                            </div>
                            {theoryRooms.map((r) => (
                              <SelectItem key={r.id} value={r.id.toString()}>
                                {r.name} ({r.capacity})
                              </SelectItem>
                            ))}
                          </>
                        )}
                        {labRooms.length > 0 && (
                          <>
                            <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
                              Laboratorios
                            </div>
                            {labRooms.map((r) => (
                              <SelectItem key={r.id} value={r.id.toString()}>
                                {r.name} ({r.capacity})
                              </SelectItem>
                            ))}
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </td>

                  {/* Fixed toggle */}
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleFixed(course.id)}
                      disabled={!hasRoom}
                      className={[
                        "inline-flex items-center justify-center h-8 w-8 border-2 transition-colors",
                        "disabled:opacity-30 disabled:pointer-events-none",
                        isFixed
                          ? "border-[#EA580C] text-[#EA580C] bg-[#EA580C]/10"
                          : "border-(--border-muted) text-(--fg-muted) hover:border-[#EA580C] hover:text-[#EA580C]",
                      ].join(" ")}
                      title={
                        !hasRoom
                          ? "Selecciona un salón primero"
                          : isFixed
                            ? "Quitar asignación fija"
                            : "Fijar asignación"
                      }
                    >
                      {isFixed ? (
                        <Lock size={13} strokeWidth={2.5} />
                      ) : (
                        <Unlock size={13} strokeWidth={2.5} />
                      )}
                    </button>
                  </td>

                  {/* Status badge */}
                  <td className="px-4 py-3 text-center">
                    {hasRoom ? (
                      <Badge variant={isFixed ? "default" : "success"}>
                        {isFixed ? "Fijo" : "Pref."}
                      </Badge>
                    ) : (
                      <Badge variant="outline">Libre</Badge>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredCourses.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="py-8 text-center text-sm text-(--fg-muted) font-medium"
                >
                  No hay cursos que coincidan con el filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
