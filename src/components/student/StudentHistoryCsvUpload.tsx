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
import { studentService } from "@/services/student.service";

interface StudentHistoryCsvUploadProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type UploadTab = "students" | "history";
type UploadStatus = "idle" | "uploading" | "success" | "error";

const TAB_CONFIG: Record<
  UploadTab,
  {
    label: string;
    columns: string;
    upload: (
      file: File,
    ) => Promise<{ created: number; skipped: number; errors: string[] }>;
  }
> = {
  students: {
    label: "Estudiantes",
    columns: "carnet, name, career_id, pensum_id, entry_year, email",
    upload: (file) => studentService.uploadStudentsCsv(file),
  },
  history: {
    label: "Historial Académico",
    columns:
      "student_carnet, course_code, semester_taken, grade, passed, is_vacation_school",
    upload: (file) => studentService.uploadHistoryCsv(file),
  },
};

export default function StudentHistoryCsvUpload({
  isOpen,
  onClose,
  onSuccess,
}: StudentHistoryCsvUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<UploadTab>("students");
  const [dragOver, setDragOver] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [created, setCreated] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const config = TAB_CONFIG[tab];

  const processFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setErrorMsg("Solo se aceptan archivos .csv");
      setUploadStatus("error");
      return;
    }
    setUploadStatus("uploading");
    setErrorMsg(null);
    try {
      const result = await config.upload(file);
      setCreated(result.created);
      setUploadStatus("success");
      setTimeout(() => {
        onSuccess();
        resetState();
      }, 2500);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error al procesar archivo",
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
    setCreated(null);
    setErrorMsg(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={uploadStatus === "uploading" ? undefined : handleClose}
      />

      <div
        className="relative z-10 w-full max-w-lg border-2 border-(--border) bg-(--bg-surface) flex flex-col rounded-3xl overflow-hidden"
        style={{ boxShadow: "var(--shadow-neo-lg)" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-(--border)">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
              Importación CSV
            </p>
            <h2 className="text-base font-black uppercase tracking-tight text-(--fg)">
              Datos de Estudiante
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={uploadStatus === "uploading"}
            className="flex items-center justify-center h-8 w-8 border-2 border-(--border) rounded-2xl neo-shadow hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all text-(--fg) disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4">
          {/* Tab selector */}
          {uploadStatus === "idle" && (
            <div className="flex gap-2">
              {(Object.keys(TAB_CONFIG) as UploadTab[]).map((t) => (
                <Button
                  key={t}
                  variant={tab === t ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setTab(t);
                    resetState();
                  }}
                >
                  {TAB_CONFIG[t].label}
                </Button>
              ))}
            </div>
          )}

          {uploadStatus === "idle" && (
            <>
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
                    "flex items-center justify-center h-12 w-12 border-2 rounded-2xl transition-colors",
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
                  Columnas esperadas ({config.label})
                </p>
                <p className="text-xs font-mono text-(--fg-muted)">
                  {config.columns}
                </p>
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
                Procesando archivo...
              </p>
            </div>
          )}

          {uploadStatus === "success" && created !== null && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="flex items-center justify-center h-14 w-14 bg-[#00E676] border-2 border-(--border) rounded-2xl neo-shadow">
                <Check size={28} strokeWidth={3} className="text-[#0C0A09]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-black uppercase tracking-wide text-(--fg)">
                  ¡Importación exitosa!
                </p>
              </div>
              <Badge variant="success" className="text-base px-5 py-2">
                {created} registros creados
              </Badge>
            </div>
          )}

          {uploadStatus === "error" && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 p-4 border-2 border-[#FF5252] bg-[#FF5252]/10 rounded-3xl">
                <AlertCircle
                  size={18}
                  className="shrink-0 text-[#FF5252]"
                  strokeWidth={2}
                />
                <div>
                  <p className="text-xs font-black uppercase text-[#FF5252]">
                    Error de importación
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
