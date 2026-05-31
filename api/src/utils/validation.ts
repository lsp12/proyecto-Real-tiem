import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "username must be at least 3 characters")
    .max(30, "username must be at most 30 characters")
    .regex(/^[a-z0-9_]+$/, "username can only contain lowercase letters, numbers and underscores")
    .toLowerCase(),
  password: z
    .string()
    .min(6, "password must be at least 6 characters")
    .max(100, "password is too long"),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "passwords do not match",
  path: ["confirm_password"],
});

export const loginSchema = z.object({
  username: z.string().min(1, "username is required").toLowerCase(),
  password: z.string().min(1, "password is required"),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .min(1, "message cannot be empty")
    .max(2000, "message is too long"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
