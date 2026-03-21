"use client";

import { AlertTriangle, AlertCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ConflictLog } from "@/types/api";

const CONFLICT_CONFIG: Record<
  ConflictLog["type"],
  {
    label: string;
    badgeVariant: "danger" | "default" | "outline";
    icon: React.ReactNode;
    rowAccent: string;
  }
> = {
  PROFESSOR_OVERLAP: {
    label: "Docente",
    badgeVariant: "danger",
    icon: <XCircle className="w-4 h-4 shrink-0 text-[#FF5252]" />,
    rowAccent: "#FF5252",
  },
  SEMESTER_OVERLAP: {
    label: "Semestre",
    badgeVariant: "default",
    icon: <AlertCircle className="w-4 h-4 shrink-0 text-[#EA580C]" />,
    rowAccent: "#EA580C",
  },
  ROOM_UNAVAILABLE: {
    label: "Salón",
    badgeVariant: "outline",
    icon: <AlertTriangle className="w-4 h-4 shrink-0 text-[#FFDE03]" />,
    rowAccent: "#FFDE03",
  },
  TIME_RESTRICTION: {
    label: "Horario",
    badgeVariant: "outline",
    icon: <AlertTriangle className="w-4 h-4 shrink-0 text-[#FFDE03]" />,
    rowAccent: "#FFDE03",
  },
};

interface ConflictLogListProps {
  logs: ConflictLog[];
}

export default function ConflictLogList({ logs }: ConflictLogListProps) {
  if (logs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Log de Conflictos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-24 border-2 border-dashed border-[var(--border-muted)] rounded-3xl text-[var(--fg-muted)] text-sm font-bold uppercase tracking-wide">
            Sin conflictos — horario óptimo
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>Log de Conflictos</CardTitle>
          <Badge variant="danger">{logs.length} conflictos</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-0 max-h-[360px] overflow-y-auto border-2 border-[var(--border)] rounded-3xl overflow-hidden">
          {logs.map((log, index) => {
            const config = CONFLICT_CONFIG[log.type] ?? {
              label: "Conflicto",
              badgeVariant: "outline" as const,
              icon: (
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#FFDE03]" />
              ),
              rowAccent: "#FFDE03",
            };
            return (
              <li
                key={log.relatedGeneId ?? index}
                className="flex items-start gap-3 p-3 border-b-[2px] border-[var(--border-muted)] last:border-b-0 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)] transition-colors"
                style={{
                  borderLeftWidth: "4px",
                  borderLeftColor: config.rowAccent,
                }}
              >
                <div className="mt-0.5">{config.icon}</div>
                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={config.badgeVariant}>{config.label}</Badge>
                    {log.relatedGeneId != null && (
                      <span className="text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)]">
                        Gene #{log.relatedGeneId}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[var(--fg)] leading-snug">
                    {log.message}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
