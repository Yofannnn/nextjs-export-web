import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { ProductTable } from "@/features/products/ProductTable";
import { listProductsAdmin } from "@/features/products/server/service";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";

export default async function AdminProductsPage() {
  await requireAdminPage();
  const [products, categories] = await Promise.all([listProductsAdmin(), listProductCategoriesAdmin()]);
  const categoryNames = Object.fromEntries(categories.map((c) => [c.id, c.name.en]));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">
            {products.length} {products.length === 1 ? "product" : "products"} in total, including hidden ones.
          </p>
        </div>
        <Link href="/admin/products/new" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
          <Plus className="size-4" aria-hidden />
          New product
        </Link>
      </header>

      <ProductTable products={products} categoryNames={categoryNames} />
    </div>
  );
}
