"use client";

import { useState } from "react";
import { Repeat, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { studentSchedulerService } from "@/services/student-scheduler.service";
import type {
  CoursePreference,
  AvailableSection,
} from "@/types/student-schedule";

const DIAS = ["", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

interface Overlap {
  courseAId: number;
  courseACode: string;
  courseBId: number;
  courseBCode: string;
}

interface AlternativeSelectorProps {
  scheduleId: number;
  overlaps: Overlap[];
  selected: CoursePreference[];
  onPreferenceChange: (courseId: number, preferredGeneId: number) => void;
}

interface AlternativeData {
  geneId: number;
  section: string;
  dayOfWeek: number;
  startTime: string;
  duration: number;
  professorName: string;
  roomName: string;
}

export default function AlternativeSelector({
  scheduleId,
  overlaps,
  selected,
  onPreferenceChange,
}: AlternativeSelectorProps) {
  const [loadingCourseId, setLoadingCourseId] = useState<number | null>(null);
  const [alternatives, setAlternatives] = useState<
    Record<number, AlternativeData[]>
  >({});

  const loadAlts = async (courseId: number) => {
    if (scheduleId <= 0) return;
    setLoadingCourseId(courseId);
    try {
      const result = await studentSchedulerService.getAlternatives(
        scheduleId,
        courseId,
      );
      const alts = (result.alternatives ?? []).map((a: AvailableSection) => ({
        geneId: a.geneId,
        section: a.section,
        dayOfWeek: a.dayOfWeek,
        startTime: a.startTime,
        duration: a.duration,
        professorName: a.professorName,
        roomName: a.roomName,
      }));
      setAlternatives((prev) => ({ ...prev, [courseId]: alts }));
    } catch {
      // silently fail, user can retry
    } finally {
      setLoadingCourseId(null);
    }
  };

  if (overlaps.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-black uppercase tracking-wider text-(--fg-muted)">
        Resolver Conflictos — Selecciona secciones preferidas
      </p>
      {overlaps.map((o, idx) => (
        <div
          key={idx}
          className="p-4 border-2 border-[#EA580C] bg-[#EA580C]/5 rounded-3xl flex flex-col gap-3"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <Repeat size={14} className="text-[#EA580C]" />
            <span className="text-xs font-bold text-(--fg)">
              <span className="font-mono">{o.courseACode}</span>
              <span className="mx-2 text-(--fg-muted)">conflicto con</span>
              <span className="font-mono">{o.courseBCode}</span>
            </span>
            {scheduleId > 0 && (
              <button
                type="button"
                onClick={() => {
                  void loadAlts(o.courseAId);
                  void loadAlts(o.courseBId);
                }}
                className="ml-auto text-[10px] font-black uppercase text-[#EA580C] underline"
              >
                Cargar alternativas
              </button>
            )}
          </div>

          {(loadingCourseId === o.courseAId ||
            loadingCourseId === o.courseBId) && (
            <Loader2 size={16} className="animate-spin text-(--fg-muted)" />
          )}

          {[o.courseAId, o.courseBId].map((courseId) => {
            const alts = alternatives[courseId];
            if (!alts || alts.length === 0) return null;
            const code =
              courseId === o.courseAId ? o.courseACode : o.courseBCode;
            return (
              <div key={courseId} className="flex flex-col gap-1.5">
                <p className="text-[10px] font-bold uppercase text-(--fg-muted)">
                  Secciones alternativas para {code}:
                </p>
                {alts.map((alt) => {
                  const isPreferred =
                    selected.find((s) => s.courseId === courseId)
                      ?.preferredGeneId === alt.geneId;
                  return (
                    <button
                      key={alt.geneId}
                      type="button"
                      onClick={() => onPreferenceChange(courseId, alt.geneId)}
                      className={[
                        "flex items-center gap-2 p-2 border-2 rounded-2xl text-left transition-all",
                        isPreferred
                          ? "border-[#EA580C] bg-[#EA580C]/10"
                          : "border-(--border-muted) hover:border-(--border)",
                      ].join(" ")}
                    >
                      <Badge
                        variant={isPreferred ? "default" : "outline"}
                        className="text-[8px]"
                      >
                        {isPreferred ? "PREFERIDA" : "SECCIÓN"}
                      </Badge>
                      <span className="text-xs font-bold text-(--fg)">
                        Sección {alt.section}
                      </span>
                      <span className="text-xs font-mono text-(--fg-muted)">
                        {DIAS[alt.dayOfWeek]} {alt.startTime}
                      </span>
                      <span className="text-[10px] text-(--fg-muted)">
                        {alt.professorName}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
