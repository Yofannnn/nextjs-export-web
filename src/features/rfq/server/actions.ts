"use server";

import { requireAdmin } from "@/lib/requireAdmin";
import { fail, zodFieldErrors, Result } from "@/lib/result";
import { revalidateAdmin } from "@/lib/revalidate";
import { runAction } from "@/lib/run-action";
import { rfqPipelineSchema, RfqResult } from "../schema";
import { processRfq, updateRfqPipeline } from "./service";

export async function submitRfq(input: unknown): Promise<RfqResult> {
  return processRfq(input);
}

export async function updateRfqPipelineAction(id: string, values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const parsed = rfqPipelineSchema.safeParse(values);
    if (!parsed.success) {
      return fail("invalid", "Please fix the highlighted fields.", zodFieldErrors(parsed.error));
    }
    const result = await updateRfqPipeline(id, parsed.data);
    if (result.ok) revalidateAdmin();
    return result;
  });
}
