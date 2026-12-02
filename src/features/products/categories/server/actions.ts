"use server";

import { requireAdmin } from "@/lib/requireAdmin";
import { fail, zodFieldErrors, type Result } from "@/lib/result";
import { revalidateAdmin, revalidatePublicSite } from "@/lib/revalidate";
import { runAction } from "@/lib/run-action";
import { categoryFormSchema } from "../schema";
import { createProductCategory, deleteProductCategory, updateProductCategory } from "./service";

function parse(values: unknown) {
  const parsed = categoryFormSchema.safeParse(values);
  return parsed.success
    ? {
        input: {
          id: parsed.data.id.trim(),
          name: { en: parsed.data.name.en.trim(), id: parsed.data.name.id.trim() },
          sortOrder: Number(parsed.data.sortOrder.trim().replace(",", ".")),
        },
      }
    : { failure: fail("invalid", "Please fix the highlighted fields.", zodFieldErrors(parsed.error)) };
}

function refresh() {
  revalidatePublicSite();
  revalidateAdmin();
}

export async function createCategoryAction(values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const { input, failure } = parse(values);
    if (!input) return failure;
    const result = await createProductCategory(input);
    if (result.ok) refresh();
    return result;
  });
}

export async function updateCategoryAction(id: string, values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const { input, failure } = parse(values);
    if (!input) return failure;
    const result = await updateProductCategory(id, input);
    if (result.ok) refresh();
    return result;
  });
}

export async function deleteCategoryAction(id: string): Promise<Result> {
  return runAction(async () => {
    await requireAdmin();
    const result = await deleteProductCategory(id);
    if (result.ok) refresh();
    return result;
  });
}
