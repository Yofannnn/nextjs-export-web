import { requireAdminPage } from "@/lib/requireAdminPage";
import { NewLink, PageHeader } from "@/components/shared/admin/kit";
import { CategoryTable } from "@/features/products/categories/CategoryTable";
import { listProductCategoriesAdmin } from "@/features/products/categories/server/service";

export default async function AdminCategoriesPage() {
  await requireAdminPage();
  const categories = await listProductCategoriesAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Categories group products in the filter buttons on the website. A category appears there once it has at least one visible product."
        action={<NewLink href="/admin/categories/new">New category</NewLink>}
      />

      <CategoryTable categories={categories} />
    </div>
  );
}
