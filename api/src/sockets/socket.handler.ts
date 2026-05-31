import { Server } from "socket.io";
import { createServer } from "http";
import jwt from "jsonwebtoken";
import { MessageModel } from "../schemas/message.schema.js";
import { IOnlineUser } from "../utils/types.js";

const online_users = new Map<string, IOnlineUser>();

export function setupSockets(
  http_server: ReturnType<typeof createServer>,
  jwt_secret: string
): Server {
  const io = new Server(http_server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token as string | undefined;
    if (!token) {
      return next(new Error("authentication required"));
    }
    try {
      const payload = jwt.verify(token, jwt_secret) as { user_id: string; username: string };
      socket.data.user_id = payload.user_id;
      socket.data.username = payload.username;
      next();
    } catch {
      next(new Error("invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const { username } = socket.data as { user_id: string; username: string };
    console.log(`[socket] connected: ${username} (${socket.id})`);

    // Track online user
    online_users.set(socket.id, { username, socket_id: socket.id });

    // Notify all clients of updated online users
    io.emit("user:online", Array.from(online_users.values()));

    // Handle chat message
    socket.on("chat:message", async (data: { content: string }) => {
      if (!data.content || typeof data.content !== "string") return;
      const content = data.content.trim().slice(0, 2000);
      if (!content) return;

      const message = await MessageModel.create({ username, content });

      io.emit("chat:message", {
        id: message._id.toString(),
        username: message.username,
        content: message.content,
        created_at: message.created_at,
      });
    });

    // Handle typing indicator
    socket.on("chat:typing", (is_typing: boolean) => {
      socket.broadcast.emit("chat:typing", { username, is_typing });
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      online_users.delete(socket.id);
      io.emit("user:online", Array.from(online_users.values()));
      console.log(`[socket] disconnected: ${username} (${socket.id})`);
    });
  });

  return io;
}
