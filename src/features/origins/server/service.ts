import "server-only";
import { cache } from "react";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { isRecordNotFound, isUniqueViolation } from "@/lib/prisma-errors";
import { requireAdmin } from "@/lib/requireAdmin";
import { fail, ok, Result } from "@/lib/result";
import { originIcons, originTones } from "../constants";
import { OriginHub, OriginInput, OriginRecord } from "../types";
import { deleteOriginRow, findOriginRow, findOriginRows, insertOrigin, updateOriginRow, type OriginRow } from "./repository";

const localizedSchema = z.object({ en: z.string(), id: z.string().default("") });

const rowSchema = z.object({
  id: z.string(),
  icon: z.enum(originIcons).catch(originIcons[0]),
  tone: z.enum(originTones).catch(originTones[0]),
  zone: localizedSchema,
  name: localizedSchema,
  area: localizedSchema,
  items: z.array(localizedSchema).catch([]),
  sortOrder: z.number(),
});

const toRecord = (row: OriginRow): OriginRecord => rowSchema.parse(row);

const toHub = (record: OriginRecord): OriginHub => ({
  id: record.id,
  icon: record.icon,
  tone: record.tone,
  zone: record.zone,
  name: record.name,
  area: record.area,
  items: record.items,
});

const toJson = (input: OriginInput) => ({
  zone: input.zone as Prisma.InputJsonValue,
  name: input.name as Prisma.InputJsonValue,
  area: input.area as Prisma.InputJsonValue,
  items: input.items as Prisma.InputJsonValue,
  icon: input.icon,
  tone: input.tone,
  sortOrder: input.sortOrder,
});

export const listOriginHubs = cache(async (): Promise<OriginHub[]> => (await findOriginRows()).map(toRecord).map(toHub));

export async function listOriginsAdmin(): Promise<OriginRecord[]> {
  await requireAdmin();
  return (await findOriginRows()).map(toRecord);
}

export async function getOriginById(id: string): Promise<OriginRecord | null> {
  await requireAdmin();
  const row = await findOriginRow(id);
  return row ? toRecord(row) : null;
}

const CODE_TAKEN = { id: "This code is already used by another origin" };

export async function createOrigin(input: OriginInput): Promise<Result<{ id: string }>> {
  await requireAdmin();

  if (await findOriginRow(input.id)) {
    return fail("conflict", "An origin with this code already exists.", CODE_TAKEN);
  }

  try {
    const row = await insertOrigin({ id: input.id, ...toJson(input) });
    return ok({ id: row.id });
  } catch (error) {
    if (isUniqueViolation(error)) return fail("conflict", "An origin with this code already exists.", CODE_TAKEN);
    throw error;
  }
}

export async function updateOrigin(id: string, input: OriginInput): Promise<Result<{ id: string }>> {
  await requireAdmin();

  if (input.id !== id) {
    return fail("invalid", "The code cannot be changed after saving.", { id: "The code cannot be changed after saving" });
  }

  try {
    await updateOriginRow(id, toJson(input));
    return ok({ id });
  } catch (error) {
    if (isRecordNotFound(error)) return fail("not_found", "Origin not found.");
    throw error;
  }
}

export async function deleteOrigin(id: string): Promise<Result> {
  await requireAdmin();

  try {
    await deleteOriginRow(id);
    return ok();
  } catch (error) {
    if (isRecordNotFound(error)) return fail("not_found", "Origin not found.");
    throw error;
  }
}
