"use client";

import { useState } from "react";
import { Trash2, Eye, Inbox, AlertCircle, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/useAsyncData";
import { studentSchedulerService } from "@/services/student-scheduler.service";
import StudentScheduleExport from "./StudentScheduleExport";
import type { StudentSchedule } from "@/types/student-schedule";

interface SavedScheduleManagerProps {
  studentId: number;
  onView: (schedule: StudentSchedule) => void;
}

export default function SavedScheduleManager({
  studentId,
  onView,
}: SavedScheduleManagerProps) {
  const { data, status, error, refetch } = useAsyncData<StudentSchedule[]>(
    () => studentSchedulerService.getStudentSchedules(studentId),
    [studentId],
  );
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await studentSchedulerService.deleteSchedule(id);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="h-16 rounded-3xl border-2 border-(--border-muted) bg-(--bg-muted) animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
        <AlertCircle size={16} className="text-[#FF5252]" />
        <span className="text-xs font-bold text-[#FF5252]">{error}</span>
      </div>
    );
  }

  const schedules = data ?? [];

  if (schedules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-10 border-2 border-dashed border-(--border-muted) rounded-3xl">
        <Inbox size={28} strokeWidth={1.5} className="text-(--fg-muted)" />
        <span className="text-sm font-medium text-(--fg-muted)">
          Sin horarios guardados aún.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {schedules.map((s) => (
        <div
          key={s.id}
          className={[
            "flex items-center justify-between p-4 border-2 rounded-3xl bg-(--bg-surface)",
            s.invalidatedAt ? "border-[#FF5252]" : "border-(--border)",
          ].join(" ")}
          style={{ boxShadow: "var(--shadow-neo)" }}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-(--fg)">
                {s.semester}
              </span>
              {s.invalidatedAt ? (
                <Badge variant="danger">Invalidado</Badge>
              ) : s.isActive ? (
                <Badge variant="success">Activo</Badge>
              ) : (
                <Badge variant="outline">Inactivo</Badge>
              )}
            </div>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-[10px] font-mono text-(--fg-muted)">
                Fitness: {s.fitness.toFixed(4)}
              </span>
              <span className="text-[10px] text-(--fg-muted)">
                {new Date(s.createdAt).toLocaleDateString("es-GT")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StudentScheduleExport scheduleId={s.id} />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onView(s)}
              title="Ver horario"
            >
              <Eye size={14} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              disabled={deletingId === s.id}
              onClick={() => void handleDelete(s.id)}
              title="Eliminar"
              className="hover:bg-[#FF5252]/10 hover:text-[#FF5252] hover:border-[#FF5252]"
            >
              <Trash2 size={14} />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
