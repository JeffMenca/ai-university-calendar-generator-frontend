"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import StudentTable from "@/components/student/StudentTable";
import StudentForm from "@/components/student/StudentForm";
import StudentHistoryTable from "@/components/student/StudentHistoryTable";
import StudentHistoryCsvUpload from "@/components/student/StudentHistoryCsvUpload";
import { useAsyncData } from "@/hooks/useAsyncData";
import { studentService } from "@/services/student.service";
import type { Student } from "@/types/student";
import type { PaginatedResponse } from "@/types/api";

export default function StudentsPage() {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | undefined>();
  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);
  const [csvOpen, setCsvOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data, status, error, refetch } = useAsyncData<
    PaginatedResponse<Student>
  >(() => studentService.getStudents(1, 200), []);

  const students = data?.data ?? [];

  const handleEdit = useCallback((student: Student) => {
    setEditStudent(student);
    setFormOpen(true);
  }, []);

  const handleNewStudent = useCallback(() => {
    setEditStudent(undefined);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (id: number) => {
      if (deleteConfirm !== id) {
        setDeleteConfirm(id);
        return;
      }
      await studentService.deleteStudent(id);
      setDeleteConfirm(null);
      refetch();
    },
    [deleteConfirm, refetch],
  );

  const handleViewHistory = useCallback((student: Student) => {
    setHistoryStudent(student);
  }, []);

  const handleViewPensum = useCallback(
    (student: Student) => {
      router.push(`/pensum/${student.id}`);
    },
    [router],
  );

  return (
    <>
      <Header
        title="Gestión de Estudiantes"
        subtitle="Administra perfiles, historial académico e importación CSV"
      />

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Button variant="primary" size="md" onClick={handleNewStudent}>
            <Plus size={14} className="mr-1.5" />
            Nuevo Estudiante
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => setCsvOpen(true)}
          >
            <Upload size={14} className="mr-1.5" />
            Importar CSV
          </Button>
        </div>

        <StudentTable
          data={students}
          isLoading={status === "loading"}
          error={error}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onViewHistory={handleViewHistory}
          onViewPensum={handleViewPensum}
        />
      </div>

      <StudentForm
        key={editStudent ? `edit-${editStudent.id}` : "new"}
        initialData={editStudent}
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditStudent(undefined);
        }}
        onSuccess={refetch}
      />

      {historyStudent && (
        <StudentHistoryTable
          student={historyStudent}
          isOpen={!!historyStudent}
          onClose={() => setHistoryStudent(null)}
        />
      )}

      <StudentHistoryCsvUpload
        isOpen={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={refetch}
      />
    </>
  );
}
