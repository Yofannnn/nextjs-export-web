import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { PageHeader } from "@/components/shared/admin/kit";
import { ProductForm } from "@/features/products/ProductForm";
import { getProductAdmin, getProductFormOptions } from "@/features/products/server/service";
import { toFormValues } from "@/features/products/mappers";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const [product, options] = await Promise.all([getProductAdmin(id), getProductFormOptions()]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit product" description={<span className="font-mono">{product.slug}</span>} />
      <ProductForm mode="edit" productId={product.id} defaultValues={toFormValues(product)} {...options} />
    </div>
  );
}
