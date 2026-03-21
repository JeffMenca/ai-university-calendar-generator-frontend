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

export function disconnectSocket(): void {
  socket?.disconnect();
}
