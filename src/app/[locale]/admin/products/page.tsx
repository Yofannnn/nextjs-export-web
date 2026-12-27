import { requireAdminPage } from "@/lib/requireAdminPage";
import { NewLink, PageHeader } from "@/components/shared/admin/kit";
import { ProductTable } from "@/features/products/ProductTable";
import { listProductsAdmin } from "@/features/products/server/service";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";

export default async function AdminProductsPage() {
  await requireAdminPage();
  const [products, categories] = await Promise.all([listProductsAdmin(), listProductCategoriesAdmin()]);
  const categoryNames = Object.fromEntries(categories.map((c) => [c.id, c.name.en]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description={`${products.length} ${products.length === 1 ? "product" : "products"} in total, including hidden ones.`}
        action={<NewLink href="/admin/products/new">New product</NewLink>}
      />

      <ProductTable products={products} categoryNames={categoryNames} />
    </div>
  );
}
