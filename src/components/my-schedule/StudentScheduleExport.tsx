"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GenerationResult } from "@/types/student-schedule";

const DAYS = [
  "",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

interface StudentScheduleExportProps {
  result: GenerationResult;
}

export default function StudentScheduleExport({
  result,
}: StudentScheduleExportProps) {
  const handlePrint = () => {
    const { schedule, fitness, totalCourses, totalGenerations, elapsedMs } =
      result;
    const sorted = [...schedule.courses].sort(
      (a, b) =>
        a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime),
    );

    const rows = sorted
      .map(
        (c) => `
        <tr>
          <td>${c.courseCode}</td>
          <td>${c.courseName}</td>
          <td>${c.section || "—"}</td>
          <td>${DAYS[c.dayOfWeek] ?? c.dayOfWeek}</td>
          <td>${c.startTime}</td>
          <td>${c.professorName || "—"}</td>
          <td>${c.roomName || "—"}</td>
        </tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Horario — ${schedule.semester}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 11px; color: #000; padding: 24px; }
    h1 { font-size: 18px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
    p.subtitle { font-size: 11px; color: #555; margin-bottom: 16px; }
    .stats { display: flex; gap: 24px; margin-bottom: 20px; }
    .stat { border: 2px solid #000; padding: 8px 14px; border-radius: 12px; }
    .stat-label { font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; color: #555; }
    .stat-value { font-size: 15px; font-weight: 900; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #000; color: #fff; font-size: 9px; font-weight: 900; text-transform: uppercase;
         letter-spacing: 0.06em; padding: 6px 8px; text-align: left; }
    td { border: 1px solid #ccc; padding: 6px 8px; vertical-align: top; }
    tr:nth-child(even) td { background: #f5f5f5; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Horario Personal — CUNOC</h1>
  <p class="subtitle">Semestre: ${schedule.semester} &nbsp;|&nbsp; Generado: ${new Date().toLocaleDateString("es-GT")}</p>
  <div class="stats">
    <div class="stat"><div class="stat-label">Aptitud</div><div class="stat-value">${Number(fitness).toFixed(4)}</div></div>
    <div class="stat"><div class="stat-label">Cursos</div><div class="stat-value">${totalCourses}</div></div>
    <div class="stat"><div class="stat-label">Generaciones</div><div class="stat-value">${totalGenerations}</div></div>
    <div class="stat"><div class="stat-label">Tiempo</div><div class="stat-value">${(elapsedMs / 1000).toFixed(1)}s</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Código</th><th>Curso</th><th>Sección</th>
        <th>Día</th><th>Hora</th><th>Catedrático</th><th>Salón</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Button variant="secondary" size="md" onClick={handlePrint}>
      <Printer size={14} className="mr-1.5" />
      Imprimir / PDF
    </Button>
  );
}
