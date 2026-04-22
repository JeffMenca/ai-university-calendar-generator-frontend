"use client";

import { Badge } from "@/components/ui/badge";
import type { RepetitionSummary } from "@/types/student";

interface RepetitionAlertsProps {
  alerts: RepetitionSummary[];
}

export default function RepetitionAlerts({ alerts }: RepetitionAlertsProps) {
  if (alerts.length === 0) return null;

  return (
    <div
      className="border-2 border-(--border) rounded-3xl overflow-hidden bg-(--bg-surface)"
      style={{ boxShadow: "var(--shadow-neo)" }}
    >
      <div className="px-5 py-3 border-b-2 border-(--border)">
        <p className="text-xs font-black uppercase tracking-wider text-(--fg)">
          Alertas de Repetición
        </p>
      </div>
      <div className="p-4 flex flex-col gap-2">
        {alerts.map((a) => {
          const isRed = a.regularLimitReached || a.vacationLimitReached;
          return (
            <div
              key={a.courseId}
              className={[
                "flex items-center justify-between p-3 border-2 rounded-2xl",
                isRed
                  ? "border-[#FF5252] bg-[#FF5252]/10"
                  : "border-[#EA580C] bg-[#EA580C]/10",
              ].join(" ")}
            >
              <div>
                <span className="text-[10px] font-mono font-bold text-(--fg-muted) block">
                  {a.courseCode}
                </span>
                <span className="text-xs font-bold text-(--fg)">
                  {a.courseName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={a.regularLimitReached ? "danger" : "outline"}
                  className="text-[10px]"
                >
                  Regular: {a.regularAttempts}
                </Badge>
                <Badge
                  variant={a.vacationLimitReached ? "danger" : "outline"}
                  className="text-[10px]"
                >
                  Vacación: {a.vacationAttempts}
                </Badge>
                {a.passed && (
                  <Badge variant="success" className="text-[10px]">
                    Aprobado
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
