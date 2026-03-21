import { apiClient } from "./api.client";
import type { ShiftConfig } from "@/types/api";

export const configService = {
  getShiftConfig(): Promise<ShiftConfig> {
    return apiClient.get<ShiftConfig>("/config/shifts").then((r) => r.data);
  },

  updateShiftConfig(config: Partial<ShiftConfig>): Promise<ShiftConfig> {
    return apiClient
      .post<ShiftConfig>("/config/shifts", config)
      .then((r) => r.data);
  },
};
