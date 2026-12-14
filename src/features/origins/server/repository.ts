import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type OriginRow = Prisma.OriginHubGetPayload<object>;

export async function findOriginRows(): Promise<OriginRow[]> {
  return prisma.originHub.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
}

export async function findOriginRow(id: string): Promise<OriginRow | null> {
  return prisma.originHub.findUnique({ where: { id } });
}

export async function insertOrigin(data: Prisma.OriginHubCreateInput) {
  return prisma.originHub.create({ data });
}

export async function updateOriginRow(id: string, data: Prisma.OriginHubUpdateInput) {
  return prisma.originHub.update({ where: { id }, data });
}

export async function deleteOriginRow(id: string) {
  return prisma.originHub.delete({ where: { id } });
}
