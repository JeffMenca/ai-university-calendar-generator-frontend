"use client";

import { useState, useMemo } from "react";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/useAsyncData";
import { studentService } from "@/services/student.service";
import type { Student } from "@/types/student";
import type { PaginatedResponse } from "@/types/api";

interface StudentSelectorProps {
  onSelect: (studentId: number) => void;
}

export default function StudentSelector({ onSelect }: StudentSelectorProps) {
  const [query, setQuery] = useState("");

  const { data, status } = useAsyncData<PaginatedResponse<Student>>(
    () => studentService.getStudents(1, 200),
    [],
  );

  const students = data?.data ?? [];

  const filtered = useMemo(() => {
    if (!query.trim()) return students;
    const q = query.toLowerCase();
    return students.filter(
      (s) =>
        s.carnet.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
    );
  }, [students, query]);

  if (status === "loading") {
    return <SkeletonCard rows={5} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Users size={16} className="text-(--fg-muted)" />
        <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted)">
          Seleccionar Estudiante
        </p>
      </div>

      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-(--fg-muted)"
        />
        <Input
          placeholder="Buscar por carnet o nombre..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto">
        {filtered.length === 0 && (
          <div className="p-6 text-center border-2 border-dashed border-(--border-muted) rounded-3xl">
            <p className="text-sm text-(--fg-muted)">
              {students.length === 0
                ? "Sin estudiantes registrados."
                : "Ningún estudiante coincide con la búsqueda."}
            </p>
          </div>
        )}

        {filtered.map((student) => (
          <button
            key={student.id}
            type="button"
            onClick={() => onSelect(student.id)}
            className="flex items-center justify-between p-3 border-2 border-(--border) rounded-3xl bg-(--bg-surface) neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all text-left"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px]">
                  {student.carnet}
                </Badge>
                <span className="text-xs font-bold text-(--fg)">
                  {student.name}
                </span>
              </div>
              <p className="text-[10px] text-(--fg-muted) mt-0.5">
                {student.careerName ?? `Carrera #${student.careerId}`} — Ingreso{" "}
                {student.entryYear}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
