import "server-only";
import { prisma } from "@/lib/prisma";

export async function findAdminByEmail(email: string) {
  return await prisma.admin.findUnique({ where: { email } });
}

export async function addFailedLogin(adminId: string) {
  const { failedLogins } = await prisma.admin.update({ where: { id: adminId }, data: { failedLogins: { increment: 1 } }, select: { failedLogins: true } });
  return failedLogins;
}

export async function lockAdmin(adminId: string, until: Date) {
  return await prisma.admin.update({ where: { id: adminId }, data: { lockedUntil: until, failedLogins: 0 } });
}

export async function markSignedIn(adminId: string, at: Date) {
  return await prisma.admin.update({ where: { id: adminId }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: at } });
}

export async function insertSession(data: { adminId: string; tokenHash: string; expiresAt: Date; absoluteExpiresAt: Date }) {
  return await prisma.adminSession.create({ data });
}

export async function findSessionByTokenHash(tokenHash: string) {
  return await prisma.adminSession.findUnique({ where: { tokenHash }, include: { admin: { select: { id: true, email: true } } } });
}

export async function extendSession(id: string, expiresAt: Date) {
  return await prisma.adminSession.update({ where: { id }, data: { expiresAt } });
}

export async function deleteSessionByTokenHash(tokenHash: string) {
  return await prisma.adminSession.deleteMany({ where: { tokenHash } });
}

export async function deleteSessionById(id: string) {
  return await prisma.adminSession.deleteMany({ where: { id } });
}

export async function deleteDeadSessions(now: Date) {
  return await prisma.adminSession.deleteMany({ where: { OR: [{ expiresAt: { lte: now } }, { absoluteExpiresAt: { lte: now } }] } });
}
