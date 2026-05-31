import { FastifyRequest, FastifyReply } from "fastify";
import bcrypt from "bcryptjs";
import { UserModel } from "../../schemas/user.schema.js";
import { registerSchema, loginSchema } from "../../utils/validation.js";

export async function registerHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const result = registerSchema.safeParse(request.body);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return reply.status(400).send({ error: "validation failed", details: errors });
  }

  const { username, password } = result.data;

  const existing_user = await UserModel.findOne({ username });
  if (existing_user) {
    return reply.status(409).send({ error: "username already taken" });
  }

  const hashed_password = await bcrypt.hash(password, 12);
  const user = await UserModel.create({ username, password: hashed_password });

  const token = await reply.jwtSign(
    { user_id: user._id.toString(), username: user.username },
    { expiresIn: "7d" }
  );

  return reply.status(201).send({
    token,
    user: { id: user._id.toString(), username: user.username },
  });
}

export async function loginHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const result = loginSchema.safeParse(request.body);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return reply.status(400).send({ error: "validation failed", details: errors });
  }

  const { username, password } = result.data;

  const user = await UserModel.findOne({ username });
  if (!user) {
    return reply.status(401).send({ error: "invalid username or password" });
  }

  const is_valid = await bcrypt.compare(password, user.password);
  if (!is_valid) {
    return reply.status(401).send({ error: "invalid username or password" });
  }

  const token = await reply.jwtSign(
    { user_id: user._id.toString(), username: user.username },
    { expiresIn: "7d" }
  );

  return reply.send({
    token,
    user: { id: user._id.toString(), username: user.username },
  });
}

export async function getMeHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    await request.jwtVerify();
    const payload = request.user as { user_id: string; username: string };
    return reply.send({ id: payload.user_id, username: payload.username });
  } catch {
    return reply.status(401).send({ error: "unauthorized" });
  }
}
