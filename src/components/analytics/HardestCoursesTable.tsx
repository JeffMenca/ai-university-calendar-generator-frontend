"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import type { HardestCourse } from "@/types/analytics";

interface HardestCoursesTableProps {
  courses: HardestCourse[];
}

export default function HardestCoursesTable({
  courses,
}: HardestCoursesTableProps) {
  if (courses.length === 0) return null;

  return (
    <div
      className="border-2 border-(--border) rounded-3xl overflow-hidden bg-(--bg-surface)"
      style={{ boxShadow: "var(--shadow-neo)" }}
    >
      <div className="px-5 py-3 border-b-2 border-(--border)">
        <p className="text-xs font-black uppercase tracking-wider text-(--fg)">
          Cursos Más Difíciles
        </p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Curso</TableHead>
            <TableHead>Intentos</TableHead>
            <TableHead>Mejor Nota</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.map((c) => (
            <TableRow key={c.courseId}>
              <TableCell>
                <div>
                  <span className="text-[10px] font-mono font-bold text-(--fg-muted) block">
                    {c.courseCode}
                  </span>
                  <span className="text-xs font-bold text-(--fg)">
                    {c.courseName}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant={c.totalAttempts >= 3 ? "danger" : "outline"}
                  className="font-mono"
                >
                  {c.totalAttempts}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-xs font-mono font-bold text-(--fg)">
                  {c.bestGrade != null ? Number(c.bestGrade).toFixed(1) : "—"}
                </span>
              </TableCell>
              <TableCell>
                {c.passed ? (
                  <Badge variant="success">Aprobado</Badge>
                ) : (
                  <Badge variant="danger">Reprobado</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
