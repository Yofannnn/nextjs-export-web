import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { CategoryForm } from "@/features/products/categories/CategoryForm";
import { getProductCategoryById } from "@/features/products/categories/server/service";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const category = await getProductCategoryById(id);
  if (!category) notFound();

  const { id: categoryId, name, sortOrder, productCount } = category;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit category</h1>
        <p className="font-mono text-xs text-slate-500">{categoryId}</p>
      </div>
      <CategoryForm mode="edit" defaultValues={{ id: categoryId, name: { en: name.en, id: name.id }, sortOrder: String(sortOrder) }} productCount={productCount} />
    </div>
  );
}
