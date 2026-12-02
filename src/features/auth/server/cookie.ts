import "server-only";
import { cookies } from "next/headers";
import { SESSION_ABSOLUTE_MS, SESSION_COOKIE } from "../constants";

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function setSessionCookie(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, { ...base, maxAge: Math.floor(SESSION_ABSOLUTE_MS / 1000) });
}

export async function clearSessionCookie() {
  (await cookies()).set(SESSION_COOKIE, "", { ...base, maxAge: 0 });
}

export async function readSessionCookie(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}
