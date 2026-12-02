import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const withProductCount = { _count: { select: { products: true } } } satisfies Prisma.ProductCategoryInclude;

export type CategoryRow = Prisma.ProductCategoryGetPayload<{ include: typeof withProductCount }>;

export async function findCategoryRows(): Promise<CategoryRow[]> {
  return prisma.productCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: withProductCount,
  });
}

export async function findCategoryRow(id: string): Promise<CategoryRow | null> {
  return prisma.productCategory.findUnique({ where: { id }, include: withProductCount });
}

export async function categoryExists(id: string): Promise<boolean> {
  return (await prisma.productCategory.count({ where: { id } })) > 0;
}

export async function countVisibleProductsByCategory(): Promise<Record<string, number>> {
  const groups = await prisma.product.groupBy({
    by: ["categoryId"],
    where: { status: { in: ["ACTIVE", "COMING_SOON"] } },
    _count: { _all: true },
  });
  return Object.fromEntries(groups.map((g) => [g.categoryId, g._count._all]));
}

export async function insertCategory(data: Prisma.ProductCategoryCreateInput) {
  return prisma.productCategory.create({ data });
}

export async function updateCategoryRow(id: string, data: Prisma.ProductCategoryUpdateInput) {
  return prisma.productCategory.update({ where: { id }, data });
}

export async function deleteCategoryRow(id: string) {
  return prisma.productCategory.delete({ where: { id } });
}
