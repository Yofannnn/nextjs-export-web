import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ComplianceKind } from "../types";

export type ComplianceRow = {
  id: string;
  name: Prisma.JsonValue;
  description: Prisma.JsonValue | null;
  icon: string | null;
  featured: boolean;
  sortOrder: number;
  _count: { products: number };
};

export type ComplianceWrite = {
  name: Prisma.InputJsonValue;
  description: Prisma.InputJsonValue | typeof Prisma.DbNull;
  icon: string | null;
  featured: boolean;
  sortOrder: number;
};

const withUsage = { _count: { select: { products: true } } } as const;

type Adapter = {
  all(): Promise<ComplianceRow[]>;
  one(id: string): Promise<ComplianceRow | null>;
  create(id: string, data: ComplianceWrite): Promise<unknown>;
  update(id: string, data: ComplianceWrite): Promise<unknown>;
  remove(id: string): Promise<unknown>;
};

const adapters: Record<ComplianceKind, Adapter> = {
  certification: {
    all: () => prisma.certification.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: withUsage }),
    one: (id) => prisma.certification.findUnique({ where: { id }, include: withUsage }),
    create: (id, data) => prisma.certification.create({ data: { id, ...data } }),
    update: (id, data) => prisma.certification.update({ where: { id }, data }),
    remove: (id) => prisma.certification.delete({ where: { id } }),
  },
  document: {
    all: () => prisma.exportDocument.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: withUsage }),
    one: (id) => prisma.exportDocument.findUnique({ where: { id }, include: withUsage }),
    create: (id, data) => prisma.exportDocument.create({ data: { id, ...data } }),
    update: (id, data) => prisma.exportDocument.update({ where: { id }, data }),
    remove: (id) => prisma.exportDocument.delete({ where: { id } }),
  },
};

export async function findComplianceRows(kind: ComplianceKind) {
  return adapters[kind].all();
}

export async function findComplianceRow(kind: ComplianceKind, id: string) {
  return adapters[kind].one(id);
}

export async function insertCompliance(kind: ComplianceKind, id: string, data: ComplianceWrite) {
  return adapters[kind].create(id, data);
}

export async function updateComplianceRow(kind: ComplianceKind, id: string, data: ComplianceWrite) {
  return adapters[kind].update(id, data);
}

export async function deleteComplianceRow(kind: ComplianceKind, id: string) {
  return adapters[kind].remove(id);
}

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
