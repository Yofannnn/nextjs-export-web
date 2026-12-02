import { z } from "zod";

export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 200;

export const newPasswordSchema = z.string().min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters`).max(PASSWORD_MAX, `Use at most ${PASSWORD_MAX} characters`);

export const newEmailSchema = z.email("Enter a valid email address").trim().min(1, "Enter an email address").max(254, "That email address is too long");

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").max(254, "Enter your email"),
  password: z.string().min(1, "Enter your password").max(PASSWORD_MAX, "Enter your password"),
  next: z.string().max(500).optional(),
});

export type LoginType = z.infer<typeof loginSchema>;
