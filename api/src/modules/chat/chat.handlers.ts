import { FastifyRequest, FastifyReply } from "fastify";
import { MessageModel } from "../../schemas/message.schema.js";

export async function getMessagesHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    return reply.status(401).send({ error: "unauthorized" });
  }

  const messages = await MessageModel.find()
    .sort({ created_at: 1 })
    .limit(100)
    .lean();

  const formatted = messages.map((msg) => ({
    id: msg._id.toString(),
    username: msg.username,
    content: msg.content,
    created_at: msg.created_at,
  }));

  return reply.send(formatted);
}
