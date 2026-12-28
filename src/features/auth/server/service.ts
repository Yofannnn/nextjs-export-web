import "server-only";
import { cache } from "react";
import { fail, ok, type Result } from "@/lib/result";
import { LOCK_MS, MAX_FAILED_LOGINS, SESSION_ABSOLUTE_MS, SESSION_IDLE_MS } from "../constants";
import { readSessionCookie } from "./cookie";
import { verifyPassword } from "./password";
import { generateToken, hashToken, looksLikeToken } from "./tokens";
import { AdminIdentity } from "../type";
import {
  addFailedLogin,
  deleteDeadSessions,
  deleteSessionById,
  deleteSessionByTokenHash,
  extendSession,
  findAdminByEmail,
  findSessionByTokenHash,
  insertSession,
  lockAdmin,
  markSignedIn,
} from "./repository";

const LOGIN_FAILED_MESSAGE = "The email or password is wrong, or the account is temporarily locked. Please try again.";

const DUMMY_PASSWORD_HASH = "$argon2id$v=19$m=19456,t=2,p=1$NNbBNDVwx2NuuRHN9cDl0A$Vud3IQbRAfK9LjvfjFwbJxofTdmTpV4qzxEE3TlNXQw";

export async function login(emailInput: string, password: string, now: Date = new Date()): Promise<Result<{ token: string }>> {
  const admin = await findAdminByEmail(emailInput);

  const passwordMatches = await verifyPassword(admin?.passwordHash ?? DUMMY_PASSWORD_HASH, password);

  if (!admin) return fail("invalid", LOGIN_FAILED_MESSAGE);

  if (admin.lockedUntil && admin.lockedUntil > now) return fail("invalid", LOGIN_FAILED_MESSAGE);

  if (!passwordMatches) {
    const failures = await addFailedLogin(admin.id);
    if (failures >= MAX_FAILED_LOGINS) {
      await lockAdmin(admin.id, new Date(now.getTime() + LOCK_MS));
      console.warn(`[auth] account ${admin.id} locked after ${failures} failed sign-ins`);
    }
    return fail("invalid", LOGIN_FAILED_MESSAGE);
  }

  await markSignedIn(admin.id, now);
  await deleteDeadSessions(now);

  const token = generateToken();
  await insertSession({
    adminId: admin.id,
    tokenHash: hashToken(token),
    expiresAt: new Date(now.getTime() + SESSION_IDLE_MS),
    absoluteExpiresAt: new Date(now.getTime() + SESSION_ABSOLUTE_MS),
  });

  return ok({ token });
}

export async function logout(token: string): Promise<void> {
  if (looksLikeToken(token)) await deleteSessionByTokenHash(hashToken(token));
}

export async function resolveSession(token: string | undefined, now: Date = new Date()): Promise<AdminIdentity | null> {
  if (!token || !looksLikeToken(token)) return null;

  const session = await findSessionByTokenHash(hashToken(token));
  if (!session) return null;

  if (session.expiresAt <= now || session.absoluteExpiresAt <= now) {
    await deleteSessionById(session.id);
    return null;
  }

  if (session.expiresAt.getTime() - now.getTime() < SESSION_IDLE_MS / 2) {
    const extended = Math.min(now.getTime() + SESSION_IDLE_MS, session.absoluteExpiresAt.getTime());
    if (extended > session.expiresAt.getTime()) await extendSession(session.id, new Date(extended));
  }

  return { id: session.admin.id, email: session.admin.email };
}

export const getCurrentAdmin = cache(async (): Promise<AdminIdentity | null> => resolveSession(await readSessionCookie()));
