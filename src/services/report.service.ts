import { apiClient } from "./api.client";
import type { ExecutionStats, ScheduleMatrixFilter } from "@/types/api";
import type { ScheduleMatrixData } from "@/types/ga";

export const reportService = {
  getScheduleMatrix(
    filters: ScheduleMatrixFilter = {},
  ): Promise<ScheduleMatrixData> {
    // dayOfWeek is a client-side filter — never send it to the backend
    const { dayOfWeek: _omit, ...backendParams } = filters;
    return apiClient
      .get<ScheduleMatrixData>("/reports/schedule", {
        params: { format: "json", ...backendParams },
      })
      .then((r) => r.data);
  },

  getExecutionStats(): Promise<ExecutionStats> {
    return apiClient
      .get<ExecutionStats>("/reports/execution-stats")
      .then((r) => r.data);
  },

  downloadSchedulePdf(filters: ScheduleMatrixFilter = {}): Promise<Blob> {
    return apiClient
      .get("/reports/schedule", {
        params: { ...filters, format: "pdf" },
        responseType: "blob",
      })
      .then((r) => r.data as Blob);
  },

  downloadScheduleCsv(filters: ScheduleMatrixFilter = {}): Promise<Blob> {
    return apiClient
      .get("/reports/schedule", {
        params: { ...filters, format: "csv" },
        responseType: "blob",
      })
      .then((r) => r.data as Blob);
  },

  exportRunSummary(): Promise<Blob> {
    return apiClient
      .get("/reports/export-run", { responseType: "blob" })
      .then((r) => r.data as Blob);
  },
};

/** Trigger a browser file download from a Blob response */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
