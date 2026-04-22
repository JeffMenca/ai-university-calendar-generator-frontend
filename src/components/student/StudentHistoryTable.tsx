"use client";

import { useState, useMemo } from "react";
import { Trash2, AlertCircle, Inbox, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAsyncData } from "@/hooks/useAsyncData";
import { studentService } from "@/services/student.service";
import AcademicRecordForm from "./AcademicRecordForm";
import type { Student, AcademicRecord } from "@/types/student";

interface StudentHistoryTableProps {
  student: Student;
  isOpen: boolean;
  onClose: () => void;
}

export default function StudentHistoryTable({
  student,
  isOpen,
  onClose,
}: StudentHistoryTableProps) {
  const { data, status, error, refetch } = useAsyncData<AcademicRecord[]>(
    () => studentService.getAcademicHistory(student.id),
    [student.id],
  );
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [recordFormOpen, setRecordFormOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<AcademicRecord | undefined>();

  const records = useMemo(() => data ?? [], [data]);

  const handleDelete = async (recordId: number) => {
    if (deletingId) return;
    setDeletingId(recordId);
    try {
      await studentService.deleteAcademicRecord(student.id, recordId);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-4xl max-h-[85vh] border-2 border-(--border) bg-(--bg-surface) flex flex-col rounded-3xl overflow-hidden"
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border) shrink-0">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
              Historial Académico
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              {student.name} ({student.carnet})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditRecord(undefined);
                setRecordFormOpen(true);
              }}
            >
              <Plus size={14} className="mr-1" />
              Agregar
            </Button>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
              <AlertCircle size={18} className="shrink-0 text-[#FF5252]" />
              <span className="text-sm font-bold uppercase text-[#FF5252]">
                {error}
              </span>
            </div>
          )}

          {status === "success" && records.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 p-12 border-2 border-dashed border-(--border-muted) rounded-3xl">
              <Inbox
                size={32}
                strokeWidth={1.5}
                className="text-(--fg-muted)"
              />
              <span className="text-sm font-medium text-(--fg-muted)">
                Sin registros académicos.
              </span>
            </div>
          )}

          {records.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Curso</TableHead>
                  <TableHead>Semestre</TableHead>
                  <TableHead>Nota</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Intento</TableHead>
                  <TableHead>Vacaciones</TableHead>
                  <TableHead className="w-28 text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {status === "loading"
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i} className="animate-pulse">
                        {Array.from({ length: 7 }).map((_, j) => (
                          <TableCell key={j}>
                            <div className="h-4 bg-(--bg-muted) w-3/4" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  : records.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <div>
                            <span className="font-bold">
                              {record.courseName ?? `Course ${record.courseId}`}
                            </span>
                            {record.courseCode && (
                              <span className="ml-2 text-xs text-(--fg-muted) font-mono">
                                {record.courseCode}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">
                          {record.semesterTaken}
                        </TableCell>
                        <TableCell className="font-mono font-bold">
                          {record.grade !== null
                            ? record.grade.toFixed(1)
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={record.passed ? "success" : "danger"}>
                            {record.passed ? "Aprobado" : "Reprobado"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {record.attemptNumber}
                        </TableCell>
                        <TableCell>
                          {record.isVacationSchool ? (
                            <Badge variant="lab">Vacaciones</Badge>
                          ) : (
                            <span className="text-xs text-(--fg-muted)">
                              Regular
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Editar registro"
                              onClick={() => {
                                setEditRecord(record);
                                setRecordFormOpen(true);
                              }}
                              className="hover:bg-[#EA580C]/10 hover:text-[#EA580C] hover:border-[#EA580C]"
                            >
                              <Pencil size={13} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Eliminar registro"
                              disabled={deletingId === record.id}
                              onClick={() => handleDelete(record.id)}
                              className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <AcademicRecordForm
        studentId={student.id}
        record={editRecord}
        isOpen={recordFormOpen}
        onClose={() => {
          setRecordFormOpen(false);
          setEditRecord(undefined);
        }}
        onSuccess={refetch}
      />
    </div>
  );
}
