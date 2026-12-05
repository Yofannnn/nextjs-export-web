import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/requireAdmin";
import { isForeignKeyViolation, isRecordNotFound, isUniqueViolation } from "@/lib/prisma-errors";
import { fail, ok, Result } from "@/lib/result";
import { ComplianceInput, ComplianceItem, ComplianceKind, ComplianceNames, ComplianceRecord } from "../types";
import {
  deleteComplianceRow,
  findComplianceRow,
  findComplianceRows,
  findExistingCertificationIds,
  findExistingDocumentIds,
  insertCompliance,
  listCertificationRows,
  listExportDocumentRows,
  updateComplianceRow,
  ComplianceRow,
  ComplianceWrite,
} from "./repository";

const localizedSchema = z.object({ en: z.string(), id: z.string().default("") });

type Row = {
  id: string;
  name: unknown;
  description: unknown;
  icon: string | null;
  featured: boolean;
};

const toItem = (row: Row): ComplianceItem => ({
  id: row.id,
  name: localizedSchema.parse(row.name),
  description: row.description == null ? undefined : localizedSchema.parse(row.description),
  icon: row.icon ?? undefined,
  featured: row.featured,
});

export async function listCertifications(): Promise<ComplianceItem[]> {
  return (await listCertificationRows()).map(toItem);
}

export async function listExportDocuments(): Promise<ComplianceItem[]> {
  return (await listExportDocumentRows()).map(toItem);
}

export async function listFeaturedCompliance() {
  const [certifications, documents] = await Promise.all([listCertifications(), listExportDocuments()]);
  return {
    certifications: certifications.filter((c) => c.featured),
    documents: documents.filter((d) => d.featured),
  };
}

export async function getComplianceNames(): Promise<ComplianceNames> {
  const [certifications, documents] = await Promise.all([listCertifications(), listExportDocuments()]);
  return {
    certifications: Object.fromEntries(certifications.map((c) => [c.id, c.name])),
    documents: Object.fromEntries(documents.map((d) => [d.id, d.name])),
  };
}

export async function findUnknownCertificationIds(ids: string[]): Promise<string[]> {
  const existing = await findExistingCertificationIds(ids);
  return ids.filter((id) => !existing.has(id));
}

export async function findUnknownDocumentIds(ids: string[]): Promise<string[]> {
  const existing = await findExistingDocumentIds(ids);
  return ids.filter((id) => !existing.has(id));
}

const toRecord = (row: ComplianceRow): ComplianceRecord => ({
  ...toItem(row),
  sortOrder: row.sortOrder,
  productCount: row._count.products,
});

export async function listComplianceAdmin(kind: ComplianceKind): Promise<ComplianceRecord[]> {
  await requireAdmin();
  return (await findComplianceRows(kind)).map(toRecord);
}

export async function getComplianceAdmin(kind: ComplianceKind, id: string): Promise<ComplianceRecord | null> {
  await requireAdmin();
  const row = await findComplianceRow(kind, id);
  return row ? toRecord(row) : null;
}

const LABEL: Record<ComplianceKind, string> = {
  certification: "certification",
  document: "export document",
};

const toWrite = (input: ComplianceInput): ComplianceWrite => ({
  name: input.name as Prisma.InputJsonValue,
  description: input.description ? (input.description as Prisma.InputJsonValue) : Prisma.DbNull,
  icon: input.icon ?? null,
  featured: input.featured,
  sortOrder: input.sortOrder,
});

const CODE_TAKEN = { id: "This code is already used" };

export async function createCompliance(kind: ComplianceKind, input: ComplianceInput): Promise<Result<{ id: string }>> {
  await requireAdmin();

  const taken = () => fail("conflict", `A ${LABEL[kind]} with this code already exists.`, CODE_TAKEN);
  if (await findComplianceRow(kind, input.id)) return taken();

  try {
    await insertCompliance(kind, input.id, toWrite(input));
    return ok({ id: input.id });
  } catch (error) {
    if (isUniqueViolation(error)) return taken();
    throw error;
  }
}

export async function updateCompliance(kind: ComplianceKind, id: string, input: ComplianceInput): Promise<Result<{ id: string }>> {
  await requireAdmin();

  if (input.id !== id) {
    return fail("invalid", "The code cannot be changed after saving.", {
      id: "The code cannot be changed after saving",
    });
  }

  try {
    await updateComplianceRow(kind, id, toWrite(input));
    return ok({ id });
  } catch (error) {
    if (isRecordNotFound(error)) return fail("not_found", `${LABEL[kind]} not found.`);
    throw error;
  }
}

export async function deleteCompliance(kind: ComplianceKind, id: string): Promise<Result> {
  await requireAdmin();

  const row = await findComplianceRow(kind, id);
  if (!row) return fail("not_found", `${LABEL[kind]} not found.`);

  const inUse = (n: number) => fail("in_use", `${n} ${n === 1 ? "product still has" : "products still have"} this ${LABEL[kind]} ticked. Untick it in those products first.`);
  if (row._count.products > 0) return inUse(row._count.products);

  try {
    await deleteComplianceRow(kind, id);
    return ok();
  } catch (error) {
    if (isForeignKeyViolation(error)) return inUse((await findComplianceRow(kind, id))?._count.products ?? 1);
    if (isRecordNotFound(error)) return fail("not_found", `${LABEL[kind]} not found.`);
    throw error;
  }
}
