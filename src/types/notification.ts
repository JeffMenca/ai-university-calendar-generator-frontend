export type NotificationType =
  | "SCHEDULE_INVALIDATED"
  | "REPETITION_WARNING"
  | "GENERAL";

export interface StudentNotification {
  id: number;
  studentId: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  relatedScheduleId: number | null;
  createdAt: string;
}

export interface ScheduleInvalidatedPayload {
  studentId: number;
  studentScheduleId: number;
  reason: string;
  affectedCourses: number[];
}

export const NOTIFICATION_SOCKET_EVENTS = {
  NEW_NOTIFICATION: "notification-new",
  SCHEDULE_INVALIDATED: "schedule-invalidated",
} as const;

export const STUDENT_SCHEDULE_EVENTS = {
  PROGRESS: "student-schedule-progress",
  COMPLETED: "student-schedule-completed",
  ERROR: "student-schedule-error",
} as const;
