import "server-only";
import { z } from "zod";
import type { ComplianceItem, ComplianceNames } from "../types";
import { findExistingCertificationIds, findExistingDocumentIds, listCertificationRows, listExportDocumentRows } from "./repository";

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
