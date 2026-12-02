"use server";

import { redirect } from "next/navigation";
import { fail, ok, type Result } from "@/lib/result";
import { LOGIN_PATH } from "../constants";
import { loginSchema } from "../schema";
import { clearSessionCookie, readSessionCookie, setSessionCookie } from "./cookie";
import { login, logout } from "./service";
import { sanitizeRedirect } from "../utils";

export async function loginAction(values: unknown): Promise<Result<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return fail("invalid", "Enter your email and password.");

  try {
    const result = await login(parsed.data.email, parsed.data.password);
    if (!result.ok) return result;

    await setSessionCookie(result.data.token);
    return ok({ redirectTo: sanitizeRedirect(parsed.data.next) });
  } catch (error) {
    console.error("[auth] sign-in failed unexpectedly", error);
    return fail("server", "Something went wrong. Please try again.");
  }
}

export async function logoutAction(): Promise<void> {
  const token = await readSessionCookie();
  if (token) await logout(token);
  await clearSessionCookie();
  redirect(LOGIN_PATH);
}
