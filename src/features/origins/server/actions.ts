"use server";

import { requireAdmin } from "@/lib/requireAdmin";
import { fail, zodFieldErrors, type Result } from "@/lib/result";
import { revalidateAdmin, revalidatePublicSite } from "@/lib/revalidate";
import { runAction } from "@/lib/run-action";
import { toOriginInput } from "../mappers";
import { originFormSchema } from "../schema";
import { createOrigin, deleteOrigin, updateOrigin } from "./service";

function parse(values: unknown) {
  const parsed = originFormSchema.safeParse(values);
  return parsed.success ? { input: toOriginInput(parsed.data) } : { failure: fail("invalid", "Please fix the highlighted fields.", zodFieldErrors(parsed.error)) };
}

function refresh() {
  revalidatePublicSite();
  revalidateAdmin();
}

export async function createOriginAction(values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const { input, failure } = parse(values);
    if (!input) return failure;
    const result = await createOrigin(input);
    if (result.ok) refresh();
    return result;
  });
}

export async function updateOriginAction(id: string, values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const { input, failure } = parse(values);
    if (!input) return failure;
    const result = await updateOrigin(id, input);
    if (result.ok) refresh();
    return result;
  });
}

export async function deleteOriginAction(id: string): Promise<Result> {
  return runAction(async () => {
    await requireAdmin();
    const result = await deleteOrigin(id);
    if (result.ok) refresh();
    return result;
  });
}
