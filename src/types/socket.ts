// Socket.io event types for type-safe WebSocket communication

import type { GAProgressPayload } from "./ga";

export const SOCKET_EVENTS = {
  GA_PROGRESS: "ga-progress",
  GA_COMPLETED: "ga-completed",
  GA_ERROR: "ga-error",
  GA_STOPPED: "ga-stopped",
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",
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
}

export interface GAStoppedPayload {
  currentGeneration: number;
  bestFitness: number;
  elapsedMs: number;
}
