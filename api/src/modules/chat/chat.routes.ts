import { FastifyInstance } from "fastify";
import { getMessagesHandler } from "./chat.handlers.js";

export async function chatRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get("/api/chat/messages", getMessagesHandler);
}
