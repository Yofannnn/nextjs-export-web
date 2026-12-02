import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/requireAdminPage";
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
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit product</h1>
        <p className="font-mono text-xs text-slate-500">{product.slug}</p>
      </div>
      <ProductForm mode="edit" defaultValues={toFormValues(product)} {...options} />
    </div>
  );
}
