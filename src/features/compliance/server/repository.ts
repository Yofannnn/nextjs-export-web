import "server-only";
import { prisma } from "@/lib/prisma";

export async function listCertificationRows() {
  return prisma.certification.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
}

export async function listExportDocumentRows() {
  return prisma.exportDocument.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
}

export async function findExistingCertificationIds(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = await prisma.certification.findMany({ where: { id: { in: ids } }, select: { id: true } });
  return new Set(rows.map((r) => r.id));
}

export async function findExistingDocumentIds(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const rows = await prisma.exportDocument.findMany({ where: { id: { in: ids } }, select: { id: true } });
  return new Set(rows.map((r) => r.id));
}
