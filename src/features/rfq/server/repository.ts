import "server-only";
import { Prisma, Rfq as RfqRow, RfqStatus as DbRfqStatus } from "@/generated/prisma/client";
import { toDbEnum } from "@/lib/dbEnum";
import { prisma } from "@/lib/prisma";
import { RfqStatus } from "../types";

export async function insertRfq(data: Prisma.RfqUncheckedCreateInput): Promise<RfqRow> {
  return prisma.rfq.create({ data });
}

export async function findRfqById(id: string): Promise<RfqRow | null> {
  return prisma.rfq.findUnique({ where: { id } });
}

export async function updateRfqById(id: string, data: Prisma.RfqUpdateInput): Promise<RfqRow> {
  return prisma.rfq.update({ where: { id }, data });
}

function buildWhere(query: { status?: RfqStatus; search?: string }): Prisma.RfqWhereInput {
  const trimmed = query.search?.trim();
  const needle = trimmed ? trimmed.replace(/[\\%_]/g, "\\$&") : undefined;
  const contains = (field: keyof Prisma.RfqWhereInput) => ({ [field]: { contains: needle, mode: "insensitive" } }) as Prisma.RfqWhereInput;

  return {
    ...(query.status ? { status: toDbEnum(query.status) as DbRfqStatus } : {}),
    ...(needle
      ? {
          OR: [contains("reference"), contains("fullName"), contains("company"), contains("email"), contains("productName"), contains("country")],
        }
      : {}),
  };
}

export async function findRfqPage(query: { status?: RfqStatus; search?: string; skip: number; take: number }): Promise<{ rows: RfqRow[]; total: number }> {
  const where = buildWhere(query);
  const [rows, total] = await prisma.$transaction([
    prisma.rfq.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: query.skip,
      take: query.take,
    }),
    prisma.rfq.count({ where }),
  ]);
  return { rows, total };
}

export async function countRfqsGroupedByStatus(): Promise<Record<string, number>> {
  const groups = await prisma.rfq.groupBy({ by: ["status"], _count: { _all: true } });
  return Object.fromEntries(groups.map((g) => [g.status, g._count._all]));
}
