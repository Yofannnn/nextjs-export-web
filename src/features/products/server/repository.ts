import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { productInclude, ProductRow } from "../mappers";

export const PUBLIC_STATUS_FILTER: Prisma.ProductWhereInput = {
  status: { in: ["ACTIVE", "COMING_SOON"] },
};

export async function findProducts(where: Prisma.ProductWhereInput = {}): Promise<ProductRow[]> {
  return prisma.product.findMany({ where, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: productInclude });
}

export async function findProductById(id: string): Promise<ProductRow | null> {
  return prisma.product.findUnique({ where: { id }, include: productInclude });
}

export async function findProductBySlug(slug: string): Promise<ProductRow | null> {
  return prisma.product.findUnique({ where: { slug }, include: productInclude });
}

export async function slugExists(slug: string): Promise<boolean> {
  return (await prisma.product.count({ where: { slug } })) > 0;
}

export async function insertProduct(data: Prisma.ProductCreateInput): Promise<ProductRow> {
  return prisma.product.create({ data, include: productInclude });
}

export async function updateProductById(id: string, data: Prisma.ProductUpdateInput): Promise<ProductRow> {
  return prisma.product.update({ where: { id }, data, include: productInclude });
}

export async function findActiveProductSummary(slug: string) {
  return prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: { id: true, slug: true, name: true },
  });
}
