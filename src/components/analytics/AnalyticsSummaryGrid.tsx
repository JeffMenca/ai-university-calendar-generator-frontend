"use client";

import type { ProgressData } from "@/types/analytics";

interface AnalyticsSummaryGridProps {
  progress: ProgressData;
}

export default function AnalyticsSummaryGrid({
  progress,
}: AnalyticsSummaryGridProps) {
  const cards = [
    {
      label: "Progreso de Carrera",
      value: `${(progress.progressPercent ?? 0).toFixed(1)}%`,
      sub: `${progress.creditsAccumulated}/${progress.totalCredits} créditos`,
      highlight: true,
    },
    {
      label: "Cursos Aprobados",
      value: String(progress.coursesWonTotal),
      sub: `${progress.coursesLostTotal} reprobados`,
    },
    {
      label: "Tasa de Aprobación",
      value: `${(progress.approvalRate ?? 0).toFixed(1)}%`,
      sub: "general",
    },
    {
      label: "Créditos Restantes",
      value: String(progress.creditsRemaining),
      sub: `de ${progress.totalCredits}`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className={[
            "p-4 border-2 border-(--border) rounded-3xl",
            c.highlight ? "bg-[#EA580C] text-white" : "bg-(--bg-surface)",
          ].join(" ")}
          style={{ boxShadow: "var(--shadow-neo)" }}
        >
          <p
            className={`text-[10px] font-black uppercase tracking-wider ${c.highlight ? "text-white/80" : "text-(--fg-muted)"}`}
          >
            {c.label}
          </p>
          <p className="text-2xl font-black mt-1">{c.value}</p>
          <p
            className={`text-xs font-bold ${c.highlight ? "text-white/60" : "text-(--fg-muted)"}`}
          >
            {c.sub}
          </p>
        </div>
      ))}
    </div>
  );
}
