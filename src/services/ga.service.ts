import { apiClient } from "./api.client";
import type { GAStartDto } from "@/types/ga";

export interface GAStatusResponse {
  status: string;
  currentGeneration: number;
  bestFitness: number;
}

export const gaService = {
  startGA(dto: GAStartDto): Promise<GAStatusResponse> {
    return apiClient
      .post<GAStatusResponse>("/ga/start", dto)
      .then((r) => r.data);
  },

  stopGA(): Promise<GAStatusResponse> {
    return apiClient.post<GAStatusResponse>("/ga/stop").then((r) => r.data);
  },

  getStatus(): Promise<GAStatusResponse> {
    return apiClient.get<GAStatusResponse>("/ga/status").then((r) => r.data);
  },
};
