import "server-only";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { isForeignKeyViolation, isRecordNotFound, isUniqueViolation } from "@/lib/prisma-errors";
import { requireAdmin } from "@/lib/requireAdmin";
import { Localized } from "@/lib/localized";
import { fail, ok, Result } from "@/lib/result";
import { CategoryInput, ProductCategoryRecord } from "../types";
import { countVisibleProductsByCategory, deleteCategoryRow, findCategoryRow, findCategoryRows, insertCategory, updateCategoryRow, type CategoryRow } from "./repository";

const localizedSchema = z.object({ en: z.string(), id: z.string().default("") });
const toName = (value: unknown): Localized => localizedSchema.parse(value);

export async function getProductCategories(): Promise<{ id: string; name: Localized }[]> {
  return (await findCategoryRows()).map((row) => ({ id: row.id, name: toName(row.name) }));
}

const toRecord = (row: CategoryRow, visible: number): ProductCategoryRecord => ({
  id: row.id,
  name: toName(row.name),
  sortOrder: row.sortOrder,
  productCount: row._count.products,
  visibleProductCount: visible,
});

export async function listProductCategoriesAdmin(): Promise<ProductCategoryRecord[]> {
  await requireAdmin();
  const [rows, visible] = await Promise.all([findCategoryRows(), countVisibleProductsByCategory()]);
  return rows.map((row) => toRecord(row, visible[row.id] ?? 0));
}

export async function getProductCategoryById(id: string): Promise<ProductCategoryRecord | null> {
  await requireAdmin();
  const row = await findCategoryRow(id);
  if (!row) return null;
  const visible = await countVisibleProductsByCategory();
  return toRecord(row, visible[id] ?? 0);
}

const CODE_TAKEN = { id: "This code is already used by another category" };

export async function createProductCategory(input: CategoryInput): Promise<Result<{ id: string }>> {
  await requireAdmin();

  if (await findCategoryRow(input.id)) {
    return fail("conflict", "A category with this code already exists.", CODE_TAKEN);
  }

  try {
    const row = await insertCategory({
      id: input.id,
      name: input.name as Prisma.InputJsonValue,
      sortOrder: input.sortOrder,
    });
    return ok({ id: row.id });
  } catch (error) {
    if (isUniqueViolation(error)) return fail("conflict", "A category with this code already exists.", CODE_TAKEN);
    throw error;
  }
}

export async function updateProductCategory(id: string, input: CategoryInput): Promise<Result<{ id: string }>> {
  await requireAdmin();

  if (input.id !== id) {
    return fail("invalid", "The code cannot be changed after saving.", { id: "The code cannot be changed after saving" });
  }

  try {
    await updateCategoryRow(id, {
      name: input.name as Prisma.InputJsonValue,
      sortOrder: input.sortOrder,
    });
    return ok({ id });
  } catch (error) {
    if (isRecordNotFound(error)) return fail("not_found", "Category not found.");
    throw error;
  }
}

export async function deleteProductCategory(id: string): Promise<Result> {
  await requireAdmin();

  const row = await findCategoryRow(id);
  if (!row) return fail("not_found", "Category not found.");

  const inUse = (n: number) => fail("in_use", `${n} ${n === 1 ? "product still uses" : "products still use"} this category. Move them to another category first.`);
  if (row._count.products > 0) return inUse(row._count.products);

  try {
    await deleteCategoryRow(id);
    return ok();
  } catch (error) {
    if (isForeignKeyViolation(error)) return inUse((await findCategoryRow(id))?._count.products ?? 1);
    if (isRecordNotFound(error)) return fail("not_found", "Category not found.");
    throw error;
  }
}
