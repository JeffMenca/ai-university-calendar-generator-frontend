import { apiClient } from "./api.client";
import type { StudentNotification } from "@/types/notification";
import type { PaginatedResponse } from "@/types/api";

function unwrapData<T>(payload: unknown): T {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as Record<string, unknown>).data as T;
  }
  return payload as T;
}

// API returns { data: [...], total, page, limit } at top level — no extra wrapping
function unwrapPaginated<T>(payload: unknown): PaginatedResponse<T> {
  if (typeof payload === "object" && payload !== null) {
    const r = payload as Record<string, unknown>;
    if (Array.isArray(r.data)) {
      const data = r.data as T[];
      const total = typeof r.total === "number" ? r.total : data.length;
      const page = typeof r.page === "number" ? r.page : 1;
      const limit = typeof r.limit === "number" ? r.limit : data.length;
      return { data, total, page, limit };
    }
  }
  return { data: [], total: 0, page: 1, limit: 0 };
}

export const notificationService = {
  getNotifications(
    studentId: number,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<StudentNotification>> {
    return apiClient
      .get(`/v2/notifications/${studentId}`, { params: { page, limit } })
      .then((r) => unwrapPaginated<StudentNotification>(r.data));
  },

  getUnreadCount(studentId: number): Promise<number> {
    return apiClient
      .get(`/v2/notifications/${studentId}/unread-count`)
      .then((r) => {
        const data = unwrapData<{ unreadCount: number }>(r.data);
        return data.unreadCount;
      });
  },

  markAsRead(notificationId: number): Promise<StudentNotification> {
    return apiClient
      .put(`/v2/notifications/${notificationId}/read`)
      .then((r) => unwrapData<StudentNotification>(r.data));
  },

  markAllAsRead(studentId: number): Promise<{ updated: number }> {
    return apiClient
      .put(`/v2/notifications/${studentId}/read-all`)
      .then((r) => r.data);
  },
};
