"use client";

import { useRef, useState } from "react";
import type { DragEvent, ChangeEvent } from "react";
import {
  Upload,
  FileSpreadsheet,
  Check,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dataService } from "@/services/data.service";
import type { EntityType } from "@/types/entities";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CsvUploadZoneProps {
  entity: EntityType;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type UploadStatus = "idle" | "uploading" | "success" | "error";

const ENTITY_LABELS: Partial<Record<EntityType, string>> = {
  careers: "Carreras",
  areas: "Áreas",
  courses: "Cursos",
  professors: "Docentes",
  rooms: "Salones",
  professor_course_eligibility: "Asignaciones Docente-Curso",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CsvUploadZone({
  entity,
  isOpen,
  onClose,
  onSuccess,
}: CsvUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [inserted, setInserted] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const processFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setErrorMsg("Solo se aceptan archivos .csv");
      setUploadStatus("error");
      return;
    }
    setUploadStatus("uploading");
    setErrorMsg(null);
    try {
      const result = await dataService.uploadCsv(entity, file);
      setInserted(result.inserted);
      setUploadStatus("success");
      setTimeout(() => {
        onSuccess();
        resetState();
      }, 2500);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error al procesar el archivo",
      );
      setUploadStatus("error");
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) void processFile(file);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
  };

  const resetState = () => {
    setUploadStatus("idle");
    setInserted(null);
    setErrorMsg(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  if (!isOpen) return null;

  const entityLabel = ENTITY_LABELS[entity] ?? entity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={uploadStatus === "uploading" ? undefined : handleClose}
      />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-lg border-2 border-(--border) bg-(--bg-surface) flex flex-col rounded-3xl overflow-hidden"
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border)">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
              Importar CSV
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              {entityLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={uploadStatus === "uploading"}
            className="flex items-center justify-center h-8 w-8 border-2 border-(--border) rounded-2xl neo-shadow hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all text-(--fg) disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Cerrar"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-4">
          {uploadStatus === "idle" && (
            <>
              {/* Drop zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={[
                  "flex flex-col items-center justify-center gap-3 py-12 px-6",
                  "border-2 border-dashed rounded-3xl cursor-pointer transition-colors",
                  dragOver
                    ? "border-[#EA580C] bg-[#EA580C]/5"
                    : "border-(--border-muted) hover:border-[#EA580C] hover:bg-[#EA580C]/5",
                ].join(" ")}
              >
                <div
                  className={[
                    "flex items-center justify-center h-12 w-12 border-2 rounded-2xl",
                    "transition-colors",
                    dragOver
                      ? "border-[#EA580C] bg-[#EA580C] text-white"
                      : "border-(--border) bg-(--bg-muted) text-(--fg-muted)",
                  ].join(" ")}
                >
                  {dragOver ? (
                    <Upload size={20} />
                  ) : (
                    <FileSpreadsheet size={20} />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-black uppercase tracking-wide text-(--fg)">
                    Arrastra tu archivo aquí
                  </p>
                  <p className="text-xs text-(--fg-muted) mt-1">
                    o haz clic para seleccionar
                  </p>
                  <p className="text-xs font-bold text-(--fg-muted) mt-1">
                    Solo archivos .CSV
                  </p>
                </div>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileInput}
              />

              <div className="p-3 bg-(--bg-muted) border-2 border-(--border-muted) rounded-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-(--fg-muted) mb-1.5">
                  Columnas esperadas
                </p>
                {entity === "careers" && (
                  <p className="text-xs font-mono text-(--fg-muted)">name</p>
                )}
                {entity === "areas" && (
                  <p className="text-xs font-mono text-(--fg-muted)">name</p>
                )}
                {entity === "courses" && (
                  <p className="text-xs font-mono text-(--fg-muted)">
                    name, code, career_id, area_id, semester, section,
                    is_mandatory, morning_eligible, afternoon_eligible, has_lab,
                    max_sections, student_weight
                  </p>
                )}
                {entity === "professors" && (
                  <p className="text-xs font-mono text-(--fg-muted)">
                    name, staff_id, entry_time, exit_time
                  </p>
                )}
                {entity === "rooms" && (
                  <p className="text-xs font-mono text-(--fg-muted)">
                    name, capacity, is_lab, morning_eligible,
                    afternoon_eligible, lab_enabled_for_theory
                  </p>
                )}
              </div>

              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleClose}
              >
                Cancelar
              </Button>
            </>
          )}

          {uploadStatus === "uploading" && (
            <div className="flex flex-col items-center gap-4 py-10">
              <Loader2
                size={36}
                className="animate-spin text-[#EA580C]"
                strokeWidth={2}
              />
              <p className="text-sm font-black uppercase tracking-wide text-(--fg)">
                Procesando archivo…
              </p>
            </div>
          )}

          {uploadStatus === "success" && inserted !== null && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="flex items-center justify-center h-14 w-14 bg-[#00E676] border-2 border-(--border) rounded-2xl neo-shadow">
                <Check size={28} strokeWidth={3} className="text-[#0C0A09]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-black uppercase tracking-wide text-(--fg)">
                  ¡Importación exitosa!
                </p>
                <p className="text-xs text-(--fg-muted) mt-1">
                  Se procesaron correctamente
                </p>
              </div>
              <Badge variant="success" className="text-base px-5 py-2">
                {inserted} registros insertados
              </Badge>
              <p className="text-xs text-(--fg-muted)">
                La vista se actualizará en breve…
              </p>
            </div>
          )}

          {uploadStatus === "error" && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10">
                <AlertCircle
                  size={18}
                  className="shrink-0 text-[#FF5252]"
                  strokeWidth={2}
                />
                <div>
                  <p className="text-xs font-black uppercase text-[#FF5252]">
                    Error al importar
                  </p>
                  <p className="text-xs text-(--fg-muted) mt-0.5">{errorMsg}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleClose}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={resetState}
                  className="flex-1"
                >
                  Reintentar
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
