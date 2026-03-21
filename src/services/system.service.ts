import { apiClient } from "./api.client";
import type { AboutInfo } from "@/types/api";

export async function getAboutInfo(): Promise<AboutInfo> {
  const response = await apiClient.get<AboutInfo>("/system/about");
  return response.data;
}
