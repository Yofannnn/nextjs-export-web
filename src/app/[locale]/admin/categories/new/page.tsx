import { requireAdminPage } from "@/lib/requireAdminPage";
import { CategoryForm } from "@/features/products/categories/CategoryForm";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";

export default async function NewCategoryPage() {
  await requireAdminPage();
  const existing = await listProductCategoriesAdmin();
  const nextSortOrder = existing.reduce((max, c) => Math.max(max, c.sortOrder + 1), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">New category</h1>
      <CategoryForm mode="create" defaultValues={{ id: "", name: { en: "", id: "" }, sortOrder: String(nextSortOrder) }} />
    </div>
  );
}
