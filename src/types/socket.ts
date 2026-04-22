// Socket.io event types for type-safe WebSocket communication

import type { GAProgressPayload } from "./ga";
import type { StudentGAProgressPayload } from "./student-schedule";
import type { StudentNotification } from "./notification";
import {
  NOTIFICATION_SOCKET_EVENTS,
  STUDENT_SCHEDULE_EVENTS,
} from "./notification";

export const SOCKET_EVENTS = {
  GA_PROGRESS: "ga-progress",
  GA_COMPLETED: "ga-completed",
  GA_ERROR: "ga-error",
  GA_STOPPED: "ga-stopped",
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",
  ...NOTIFICATION_SOCKET_EVENTS,
  ...STUDENT_SCHEDULE_EVENTS,
} as const;

export type SocketEventName =
  (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

export interface GACompletedPayload {
  finalFitness: number;
  totalGenerations: number;
  elapsedMs: number;
  scheduleId: number;
}

export interface GAErrorPayload {
  message: string;
  code: string;
}

// Typed event map for socket.on() listeners
export interface ServerToClientEvents {
  [SOCKET_EVENTS.GA_PROGRESS]: (payload: GAProgressPayload) => void;
  [SOCKET_EVENTS.GA_COMPLETED]: (payload: GACompletedPayload) => void;
  [SOCKET_EVENTS.GA_ERROR]: (payload: GAErrorPayload) => void;
  [SOCKET_EVENTS.GA_STOPPED]: (payload: GAStoppedPayload) => void;
  [NOTIFICATION_SOCKET_EVENTS.NEW_NOTIFICATION]: (
    payload: StudentNotification,
  ) => void;
  [NOTIFICATION_SOCKET_EVENTS.SCHEDULE_INVALIDATED]: (payload: {
    studentId: number;
    studentScheduleId: number;
    reason: string;
    affectedCourses: number[];
  }) => void;
  [STUDENT_SCHEDULE_EVENTS.PROGRESS]: (
    payload: StudentGAProgressPayload,
  ) => void;
  [STUDENT_SCHEDULE_EVENTS.COMPLETED]: (payload: {
    studentId: number;
    scheduleId: number;
    fitness: number;
    totalGenerations: number;
    totalCourses: number;
    totalCredits: number;
    elapsedMs: number;
  }) => void;
  [STUDENT_SCHEDULE_EVENTS.ERROR]: (payload: {
    studentId: number;
    message: string;
    code: string;
  }) => void;
}

export interface GAStoppedPayload {
  currentGeneration: number;
  bestFitness: number;
  elapsedMs: number;
}
