import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3001";

let socket_instance: Socket | null = null;

export function getSocket(): Socket | null {
  return socket_instance;
}

export function connectSocket(token: string): Socket {
  // Reuse existing socket instance to prevent duplicate connections
  // (React StrictMode mounts twice in development)
  if (socket_instance) {
    return socket_instance;
  }

  socket_instance = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  return socket_instance;
}

export function disconnectSocket(): void {
  if (socket_instance) {
    socket_instance.disconnect();
    socket_instance = null;
  }
}
