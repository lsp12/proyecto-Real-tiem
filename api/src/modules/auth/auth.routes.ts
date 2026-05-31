import { FastifyInstance } from "fastify";
import { registerHandler, loginHandler, getMeHandler } from "./auth.handlers.js";

export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post("/api/auth/register", registerHandler);
  fastify.post("/api/auth/login", loginHandler);
  fastify.get("/api/auth/me", getMeHandler);
}
