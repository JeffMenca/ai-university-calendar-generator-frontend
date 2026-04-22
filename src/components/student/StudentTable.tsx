"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Trash2,
  Pencil,
  BookOpen,
  History,
  AlertCircle,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Student } from "@/types/student";

interface StudentTableProps {
  data: Student[];
  isLoading: boolean;
  error: string | null;
  onEdit: (student: Student) => void;
  onDelete: (id: number) => void;
  onViewHistory: (student: Student) => void;
  onViewPensum: (student: Student) => void;
}

function SkeletonRows() {
  const widths = ["75%", "55%", "65%", "45%", "60%", "40%"];
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i} className="animate-pulse">
          {Array.from({ length: 6 }).map((_, j) => (
            <TableCell key={j}>
              <div
                className="h-4 bg-(--bg-muted)"
                style={{ width: widths[j % widths.length] }}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

export default function StudentTable({
  data,
  isLoading,
  error,
  onEdit,
  onDelete,
  onViewHistory,
  onViewPensum,
}: StudentTableProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter(
      (s) =>
        s.carnet.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
    );
  }, [data, search]);

  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
        <AlertCircle size={18} className="shrink-0 text-[#FF5252]" />
        <span className="text-sm font-bold uppercase text-[#FF5252]">
          {error}
        </span>
      </div>
    );
  }

  if (!isLoading && data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
        <Inbox size={32} strokeWidth={1.5} className="text-(--fg-muted)" />
        <span className="text-sm font-medium text-(--fg-muted)">
          Sin estudiantes registrados aún.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-sm">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-(--fg-muted)"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por carnet o nombre..."
          className="pl-9"
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Carnet</TableHead>
            <TableHead>Nombre</TableHead>
            <TableHead>Carrera</TableHead>
            <TableHead>Pensum</TableHead>
            <TableHead>Año Ingreso</TableHead>
            <TableHead className="w-36 text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <SkeletonRows />
          ) : (
            filtered.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <Badge variant="outline" className="font-mono">
                    {student.carnet}
                  </Badge>
                </TableCell>
                <TableCell className="font-bold">{student.name}</TableCell>
                <TableCell>
                  {student.careerName ?? `ID: ${student.careerId}`}
                </TableCell>
                <TableCell>
                  {student.pensumName ?? `ID: ${student.pensumId}`}
                </TableCell>
                <TableCell>{student.entryYear}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Ver historial"
                      onClick={() => onViewHistory(student)}
                      className="hover:bg-[#EA580C]/10 hover:text-[#EA580C] hover:border-[#EA580C]"
                    >
                      <History size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Ver pensum"
                      onClick={() => onViewPensum(student)}
                      className="hover:bg-[#00E5FF]/10 hover:text-[#00E5FF] hover:border-[#00E5FF]"
                    >
                      <BookOpen size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Editar estudiante"
                      onClick={() => onEdit(student)}
                      className="hover:bg-[#EA580C]/10 hover:text-[#EA580C] hover:border-[#EA580C]"
                    >
                      <Pencil size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Eliminar estudiante"
                      onClick={() => onDelete(student.id)}
                      className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {!isLoading && filtered.length === 0 && data.length > 0 && (
        <p className="text-center text-sm text-(--fg-muted) py-4">
          Sin resultados para &quot;{search}&quot;
        </p>
      )}
    </div>
  );
}
