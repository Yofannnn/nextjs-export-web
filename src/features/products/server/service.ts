import "server-only";
import { z } from "zod";
import { categoryExists } from "@/features/products/categories/server/repository";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";
import { findUnknownCertificationIds, findUnknownDocumentIds, listCertifications, listExportDocuments } from "@/features/compliance/server/service";
import { requireAdmin } from "@/lib/requireAdmin";
import type { Localized } from "@/lib/localized";
import { isRecordNotFound, isUniqueViolation } from "@/lib/prisma-errors";
import { fail, ok, type Result } from "@/lib/result";
import type { Product, ProductInput } from "../types";
import { toProduct, toProductCreateData, toProductUpdateData } from "../mappers";
import { PUBLIC_STATUS_FILTER, findActiveProductSummary, findProductById, findProducts, findProductBySlug, insertProduct, slugExists, updateProductById } from "./repository";

export async function getProducts(query: { categoryId?: string } = {}): Promise<Product[]> {
  const rows = await findProducts({
    ...PUBLIC_STATUS_FILTER,
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
  });
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await findProductBySlug(slug);
  return row && (row.status === "ACTIVE" || row.status === "COMING_SOON") ? toProduct(row) : null;
}

const localizedSchema = z.object({ en: z.string(), id: z.string().default("") });

export async function getRfqProductOptions(): Promise<{ slug: string; name: Localized }[]> {
  const rows = await findProducts({ status: "ACTIVE" });
  return rows.map((row) => ({ slug: row.slug, name: localizedSchema.parse(row.name) }));
}

export async function getActiveProductForRfq(slug: string): Promise<{ id: string; slug: string; name: Localized } | null> {
  const row = await findActiveProductSummary(slug);
  return row ? { id: row.id, slug: row.slug, name: localizedSchema.parse(row.name) } : null;
}

export async function listProductsAdmin(): Promise<Product[]> {
  await requireAdmin();
  return (await findProducts()).map(toProduct);
}

export async function getProductAdmin(id: string): Promise<Product | null> {
  await requireAdmin();
  const row = await findProductById(id);
  return row ? toProduct(row) : null;
}

type Option = { id: string; name: string };

export async function getProductFormOptions(): Promise<{
  categories: Option[];
  certifications: Option[];
  documents: Option[];
}> {
  await requireAdmin();
  const [categories, certifications, documents] = await Promise.all([listProductCategoriesAdmin(), listCertifications(), listExportDocuments()]);
  return {
    categories: categories.map((c) => ({ id: c.id, name: c.name.en })),
    certifications: certifications.map((c) => ({ id: c.id, name: c.name.en })),
    documents: documents.map((d) => ({ id: d.id, name: d.name.en })),
  };
}

const unique = (ids: string[]) => [...new Set(ids)];

const normalize = (input: ProductInput): ProductInput => ({
  ...input,
  certifications: unique(input.certifications),
  documents: unique(input.documents),
});

async function checkReferences(input: ProductInput): Promise<Record<string, string>> {
  const errors: Record<string, string> = {};

  if (!(await categoryExists(input.categoryId))) {
    errors.categoryId = "This category no longer exists";
  }
  const [unknownCertifications, unknownDocuments] = await Promise.all([findUnknownCertificationIds(input.certifications), findUnknownDocumentIds(input.documents)]);
  if (unknownCertifications.length > 0) {
    errors.certifications = `Unknown certification: ${unknownCertifications.join(", ")}`;
  }
  if (unknownDocuments.length > 0) {
    errors.documents = `Unknown document: ${unknownDocuments.join(", ")}`;
  }
  return errors;
}

const SLUG_TAKEN = "This slug is already used by another product";

function rejected(errors: Record<string, string>, slugTaken = false) {
  const onlyTakenSlug = slugTaken && Object.keys(errors).length === 1 && "slug" in errors;
  return fail(onlyTakenSlug ? "conflict" : "invalid", "Please fix the highlighted fields.", errors);
}

export async function createProduct(raw: ProductInput): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const input = normalize(raw);

  const errors = await checkReferences(input);
  const slugTaken = await slugExists(input.slug);
  if (slugTaken) errors.slug = SLUG_TAKEN;
  if (Object.keys(errors).length > 0) return rejected(errors, slugTaken);

  try {
    const row = await insertProduct(toProductCreateData(input));
    return ok({ id: row.id });
  } catch (error) {
    if (isUniqueViolation(error)) return rejected({ slug: SLUG_TAKEN }, true);
    throw error;
  }
}

export async function updateProduct(id: string, raw: ProductInput): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const input = normalize(raw);

  const existing = await findProductById(id);
  if (!existing) return fail("not_found", "Product not found.");

  const errors = await checkReferences(input);

  if (input.slug !== existing.slug) errors.slug = "The slug cannot be changed after saving";
  if (Object.keys(errors).length > 0) return rejected(errors);

  try {
    await updateProductById(id, toProductUpdateData(input));
    return ok({ id });
  } catch (error) {
    if (isRecordNotFound(error)) return fail("not_found", "Product not found.");
    throw error;
  }
}
