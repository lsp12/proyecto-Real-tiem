import Fastify from "fastify";
import cors from "@fastify/cors";
import jwtPlugin from "@fastify/jwt";
import { createServer } from "http";
import { connectDatabase, isDatabaseReady } from "./plugins/database.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { chatRoutes } from "./modules/chat/chat.routes.js";
import { setupSockets } from "./sockets/socket.handler.js";

const PORT = Number(process.env.PORT) || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "pulsechat-super-secret-jwt-key-dev";

async function start(): Promise<void> {
  await connectDatabase();

  const fastify = Fastify({ logger: false, serverFactory: (handler) => createServer(handler) });

  // Plugins
  await fastify.register(cors, {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  });

  await fastify.register(jwtPlugin, { secret: JWT_SECRET });

  // Routes
  await fastify.register(authRoutes);
  await fastify.register(chatRoutes);

  // Health check — used by the frontend to detect DB outages (e.g. Atlas sleeping)
  fastify.get("/health", async (_, reply) => {
    const db_ready = isDatabaseReady();
    const status = db_ready ? "ok" : "db_down";
    const http_code = db_ready ? 200 : 503;

    return reply.status(http_code).send({
      status,
      db_status: db_ready ? "connected" : "unavailable",
      timestamp: new Date().toISOString(),
    });
  });

  // Setup Socket.IO on the same underlying http server
  setupSockets(fastify.server as ReturnType<typeof createServer>, JWT_SECRET);

  await fastify.listen({ port: PORT, host: "0.0.0.0" });

  console.log(`[server] pulsechat api + socket.io running on http://localhost:${PORT}`);
}

start().catch((err) => {
  console.error("[server] fatal error:", err);
  process.exit(1);
});
