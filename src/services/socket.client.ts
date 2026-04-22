import { io, type Socket } from "socket.io-client";
import type { ServerToClientEvents } from "@/types/socket";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:3005";

// Typed socket restricted to server→client events we care about
type AppSocket = Socket<ServerToClientEvents, Record<string, never>>;

let socket: AppSocket | null = null;

/**
 * Returns the singleton Socket.io client instance.
 * Lazily connects on first call — safe to call multiple times.
 */
export function getSocket(): AppSocket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      reconnectionAttempts: 5,
      reconnectionDelay: 2_000,
      transports: ["websocket"],
    }) as AppSocket;
  }
  return socket;
}

export function connectSocket(): void {
  const s = getSocket();
  if (!s.connected) s.connect();
}

/**
 * Connect (or reconnect) the socket with the student's room query param.
 * The backend joins the socket to room `student:<studentId>` on connect,
 * which is required to receive student-schedule-* events.
 * Returns a Promise that resolves once the socket is actually connected.
 */
export function connectSocketWithStudent(studentId: number): Promise<void> {
  const s = getSocket();
  s.io.opts.query = { studentId: String(studentId) };

  if (s.connected) {
    // Already connected — must disconnect and reconnect so the server
    // processes the new query param and joins the student room.
    return new Promise((resolve) => {
      s.once("connect", resolve);
      s.disconnect();
      s.connect();
    });
  }

  return new Promise((resolve) => {
    s.once("connect", resolve);
    s.connect();
  });
}

export function disconnectSocket(): void {
  socket?.disconnect();
}
