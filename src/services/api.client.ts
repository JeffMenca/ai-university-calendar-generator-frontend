import axios, { type AxiosInstance, AxiosError } from "axios";
import type { ApiError } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3005/api";

function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30_000,
    headers: { "Content-Type": "application/json" },
  });

  // Attach auth token if stored (placeholder for future auth)
  client.interceptors.request.use((config) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Normalize error shape from NestJS; surface network-down errors clearly
  client.interceptors.response.use(
    (res) => res,
    (error: AxiosError<ApiError>) => {
      if (!error.response) {
        // Network-level failure (ERR_NETWORK, ECONNREFUSED, timeout, etc.)
        return Promise.reject(
          new Error("Server unreachable. Check that the backend is running."),
        );
      }
      const message =
        error.response.data?.message ??
        error.message ??
        "An unexpected error occurred";
      return Promise.reject(new Error(message));
    },
  );

  return client;
}

// Singleton instance — import this, never re-create it
export const apiClient = createApiClient();
