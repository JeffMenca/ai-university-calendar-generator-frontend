"use client";

import type { AveragesData } from "@/types/analytics";

interface AverageComparisonProps {
  averages: AveragesData;
}

export default function AverageComparison({
  averages,
}: AverageComparisonProps) {
  return (
    <div
      className="border-2 border-(--border) rounded-3xl bg-(--bg-surface) p-6 flex items-center justify-center gap-8"
      style={{ boxShadow: "var(--shadow-neo)" }}
    >
      <div className="text-center">
        <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
          Promedio General
        </p>
        <p className="text-4xl font-black text-(--fg) mt-1">
          {averages.generalAverage != null
            ? averages.generalAverage.toFixed(2)
            : "—"}
        </p>
      </div>
      <div className="w-px h-16 bg-(--border-muted)" />
      <div className="text-center">
        <p className="text-[10px] font-black uppercase tracking-wider text-(--fg-muted)">
          Promedio Limpio
        </p>
        <p className="text-4xl font-black text-[#00E676] mt-1">
          {averages.cleanAverage != null
            ? averages.cleanAverage.toFixed(2)
            : "—"}
        </p>
      </div>
    </div>
  );
}
