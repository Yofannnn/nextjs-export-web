"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/requireAdmin";
import { fail, zodFieldErrors, Failure, Result } from "@/lib/result";
import { revalidateAdmin, revalidatePublicSite } from "@/lib/revalidate";
import { runAction } from "@/lib/run-action";
import { complianceFormSchema } from "../schema";
import { ComplianceInput, ComplianceKind } from "../types";
import { createCompliance, deleteCompliance, updateCompliance } from "./service";
import { toComplianceInput } from "../mappers";

const kindSchema = z.enum(["certification", "document"]);

type Parsed = { ok: true; kind: ComplianceKind; input: ComplianceInput } | { ok: false; failure: Failure };

function parse(kind: unknown, values: unknown): Parsed {
  const k = kindSchema.safeParse(kind);
  if (!k.success) return { ok: false, failure: fail("invalid", "Unknown kind.") };

  const parsed = complianceFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      failure: fail("invalid", "Please fix the highlighted fields.", zodFieldErrors(parsed.error)),
    };
  }
  return { ok: true, kind: k.data, input: toComplianceInput(parsed.data) };
}

function refresh() {
  revalidatePublicSite();
  revalidateAdmin();
}

export async function createComplianceAction(kind: unknown, values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const parsed = parse(kind, values);
    if (!parsed.ok) return parsed.failure;
    const result = await createCompliance(parsed.kind, parsed.input);
    if (result.ok) refresh();
    return result;
  });
}

export async function updateComplianceAction(kind: unknown, id: string, values: unknown): Promise<Result<{ id: string }>> {
  return runAction(async () => {
    await requireAdmin();
    const parsed = parse(kind, values);
    if (!parsed.ok) return parsed.failure;
    const result = await updateCompliance(parsed.kind, id, parsed.input);
    if (result.ok) refresh();
    return result;
  });
}

export async function deleteComplianceAction(kind: unknown, id: string): Promise<Result> {
  return runAction(async () => {
    await requireAdmin();
    const k = kindSchema.safeParse(kind);
    if (!k.success) return fail("invalid", "Unknown kind.");
    const result = await deleteCompliance(k.data, id);
    if (result.ok) refresh();
    return result;
  });
}
