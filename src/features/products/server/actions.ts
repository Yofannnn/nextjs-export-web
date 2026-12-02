"use server";

import { requireAdmin } from "@/lib/requireAdmin";
import { fail, zodFieldErrors, type Result } from "@/lib/result";
import { revalidateAdmin, revalidatePublicSite } from "@/lib/revalidate";
import { runAction } from "@/lib/run-action";
import { productFormSchema } from "../schema";
import { createProduct, updateProduct } from "./service";
import { toProductInput } from "../mappers";

function parse(values: unknown) {
  const parsed = productFormSchema.safeParse(values);
  return parsed.success ? { input: toProductInput(parsed.data) } : { failure: fail("invalid", "Please fix the highlighted fields.", zodFieldErrors(parsed.error)) };
}

export async function createProductAction(values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const { input, failure } = parse(values);
    if (!input) return failure;
    const result = await createProduct(input);
    if (result.ok) {
      revalidatePublicSite();
      revalidateAdmin();
    }
    return result;
  });
}

export async function updateProductAction(id: string, values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const { input, failure } = parse(values);
    if (!input) return failure;
    const result = await updateProduct(id, input);
    if (result.ok) {
      revalidatePublicSite();
      revalidateAdmin();
    }
    return result;
  });
}
