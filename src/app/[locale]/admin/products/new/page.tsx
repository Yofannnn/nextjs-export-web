import { requireAdminPage } from "@/lib/requireAdminPage";
import { PageHeader } from "@/components/shared/admin/kit";
import { ProductForm } from "@/features/products/ProductForm";
import { getProductFormOptions } from "@/features/products/server/service";
import { emptyProductForm } from "@/features/products/mappers";

export default async function NewProductPage() {
  await requireAdminPage();
  const options = await getProductFormOptions();

  return (
    <div className="space-y-6">
      <PageHeader title="New product" />
      <ProductForm mode="create" defaultValues={emptyProductForm()} {...options} />
    </div>
  );
}
