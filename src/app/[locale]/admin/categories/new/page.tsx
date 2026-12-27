import { requireAdminPage } from "@/lib/requireAdminPage";
import { PageHeader } from "@/components/shared/admin/kit";
import { CategoryForm } from "@/features/products/categories/CategoryForm";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";

export default async function NewCategoryPage() {
  await requireAdminPage();
  const existing = await listProductCategoriesAdmin();
  const nextSortOrder = existing.reduce((max, c) => Math.max(max, c.sortOrder + 1), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="New category" />
      <CategoryForm mode="create" defaultValues={{ id: "", name: { en: "", id: "" }, sortOrder: String(nextSortOrder) }} />
    </div>
  );
}
