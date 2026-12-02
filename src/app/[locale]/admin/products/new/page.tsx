import { requireAdminPage } from "@/lib/requireAdminPage";
import { ProductForm } from "@/features/products/ProductForm";
import { getProductFormOptions } from "@/features/products/server/service";
import { emptyProductForm } from "@/features/products/mappers";

export default async function NewProductPage() {
  await requireAdminPage();
  const options = await getProductFormOptions();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">New product</h1>
      <ProductForm mode="create" defaultValues={emptyProductForm()} {...options} />
    </div>
  );
}
