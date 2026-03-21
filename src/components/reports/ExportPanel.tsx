"use client";

import { useState } from "react";
import { FileText, Download, FileArchive, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { reportService, triggerBlobDownload } from "@/services/report.service";
import type { ScheduleMatrixFilter } from "@/types/api";

type DownloadState = "idle" | "loading" | "done" | "error";

interface ExportPanelProps {
  filters: ScheduleMatrixFilter;
}

export default function ExportPanel({ filters }: ExportPanelProps) {
  const [pdfState, setPdfState] = useState<DownloadState>("idle");
  const [csvState, setCsvState] = useState<DownloadState>("idle");
  const [summaryState, setSummaryState] = useState<DownloadState>("idle");

  async function handleDownloadPdf() {
    if (pdfState === "loading") return;
    setPdfState("loading");
    try {
      const blob = await reportService.downloadSchedulePdf(filters);
      triggerBlobDownload(blob, "horario-cunoc.pdf");
      setPdfState("done");
    } catch {
      setPdfState("error");
    } finally {
      setTimeout(() => setPdfState("idle"), 3_000);
    }
  }

  async function handleDownloadCsv() {
    if (csvState === "loading") return;
    setCsvState("loading");
    try {
      const blob = await reportService.downloadScheduleCsv(filters);
      triggerBlobDownload(blob, "horario-cunoc.csv");
      setCsvState("done");
    } catch {
      setCsvState("error");
    } finally {
      setTimeout(() => setCsvState("idle"), 3_000);
    }
  }

  async function handleExportSummary() {
    if (summaryState === "loading") return;
    setSummaryState("loading");
    try {
      const blob = await reportService.exportRunSummary();
      triggerBlobDownload(blob, "resumen-ejecucion-ga.pdf");
      setSummaryState("done");
    } catch {
      setSummaryState("error");
    } finally {
      setTimeout(() => setSummaryState("idle"), 3_000);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Exportar Horario</CardTitle>
        <CardDescription>
          Descarga la matriz de horarios o el resumen de ejecución del AG.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* PDF download */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
              Matriz PDF
            </span>
            <Button
              variant={pdfState === "error" ? "danger" : "primary"}
              size="xl"
              className="w-full gap-3 text-base"
              onClick={handleDownloadPdf}
              disabled={pdfState === "loading"}
              aria-busy={pdfState === "loading"}
            >
              {pdfState === "loading" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {pdfState === "loading"
                ? "Generando..."
                : pdfState === "done"
                  ? "¡Descargado!"
                  : pdfState === "error"
                    ? "Error"
                    : "Descargar PDF"}
            </Button>
          </div>

          {/* CSV download */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
              Matriz CSV
            </span>
            <Button
              variant={csvState === "error" ? "danger" : "secondary"}
              size="xl"
              className="w-full gap-3 text-base"
              onClick={handleDownloadCsv}
              disabled={csvState === "loading"}
              aria-busy={csvState === "loading"}
            >
              {csvState === "loading" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
              {csvState === "loading"
                ? "Generando..."
                : csvState === "done"
                  ? "¡Descargado!"
                  : csvState === "error"
                    ? "Error"
                    : "Descargar CSV"}
            </Button>
          </div>

          {/* Run summary */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--fg-muted)]">
              Resumen de Ejecución
            </span>
            <Button
              variant={summaryState === "error" ? "danger" : "secondary"}
              size="xl"
              className="w-full gap-3 text-base"
              onClick={handleExportSummary}
              disabled={summaryState === "loading"}
              aria-busy={summaryState === "loading"}
            >
              {summaryState === "loading" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <FileArchive className="w-5 h-5" />
              )}
              {summaryState === "loading"
                ? "Generando..."
                : summaryState === "done"
                  ? "¡Exportado!"
                  : summaryState === "error"
                    ? "Error"
                    : "Exportar Resumen"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
