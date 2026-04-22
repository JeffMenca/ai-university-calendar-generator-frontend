"use client";

import { Calendar, Clock, User, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import type { GenerationResult } from "@/types/student-schedule";

interface StudentScheduleResultProps {
  result: GenerationResult;
}

const DAYS = ["", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function StudentScheduleResult({
  result,
}: StudentScheduleResultProps) {
  const {
    schedule,
    fitness,
    totalCourses,
    totalGenerations,
    elapsedMs,
    warnings,
  } = result;

  return (
    <div className="flex flex-col gap-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Aptitud"
          value={fitness.toFixed(4)}
          icon={<Calendar size={14} />}
          highlight
        />
        <StatCard
          label="Cursos"
          value={String(totalCourses)}
          icon={<Clock size={14} />}
        />
        <StatCard
          label="Generaciones"
          value={String(totalGenerations)}
          icon={<Calendar size={14} />}
        />
        <StatCard
          label="Tiempo"
          value={`${(elapsedMs / 1000).toFixed(1)}s`}
          icon={<Clock size={14} />}
        />
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="p-3 border-2 border-[#FFDE03] bg-[#FFDE03]/10 rounded-3xl">
          <p className="text-xs font-black uppercase tracking-wider text-(--fg) mb-1">
            Advertencias
          </p>
          {warnings.map((w, i) => (
            <p key={i} className="text-xs text-(--fg-muted)">
              {w}
            </p>
          ))}
        </div>
      )}

      {/* Schedule table */}
      <Card>
        <CardHeader>
          <CardTitle>Horario Generado</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Curso</TableHead>
                <TableHead>Sección</TableHead>
                <TableHead>Día</TableHead>
                <TableHead>Hora</TableHead>
                <TableHead>Catedrático</TableHead>
                <TableHead>Salón</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.courses
                .sort(
                  (a, b) =>
                    a.dayOfWeek - b.dayOfWeek ||
                    a.startTime.localeCompare(b.startTime),
                )
                .map((course, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <div>
                        <span className="text-xs font-mono font-bold text-(--fg-muted) block">
                          {course.courseCode}
                        </span>
                        <span className="text-xs font-bold text-(--fg)">
                          {course.courseName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{course.section}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-bold">
                        {DAYS[course.dayOfWeek] ?? course.dayOfWeek}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-mono">
                        {course.startTime}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <User size={10} className="text-(--fg-muted)" />
                        <span className="text-xs">{course.professorName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin size={10} className="text-(--fg-muted)" />
                        <span className="text-xs">{course.roomName}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  highlight,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={[
        "p-4 border-2 border-(--border) rounded-3xl",
        highlight ? "bg-[#EA580C] text-white" : "bg-(--bg-surface)",
      ].join(" ")}
      style={{ boxShadow: "var(--shadow-neo)" }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className={highlight ? "text-white/80" : "text-(--fg-muted)"}>
          {icon}
        </span>
        <span
          className={`text-[10px] font-black uppercase tracking-wider ${highlight ? "text-white/80" : "text-(--fg-muted)"}`}
        >
          {label}
        </span>
      </div>
      <p className="text-xl font-black">{value}</p>
    </div>
  );
}
