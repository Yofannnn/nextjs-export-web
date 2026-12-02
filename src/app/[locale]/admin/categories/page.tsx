import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { CategoryTable } from "@/features/products/categories/CategoryTable";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const categories = await listProductCategoriesAdmin();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Categories</h1>
          <p className="max-w-xl text-sm text-slate-500">Categories group products in the filter buttons on the website. A category appears there once it has at least one visible product.</p>
        </div>
        <Link href="/admin/categories/new" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
          <Plus className="size-4" aria-hidden />
          New category
        </Link>
      </header>

      <CategoryTable categories={categories} />
    </div>
  );
}
