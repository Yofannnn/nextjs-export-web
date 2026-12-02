import Link from "next/link";
import { Pencil } from "lucide-react";
import type { ProductCategoryRecord } from "./types";

function Visibility({ category }: { category: ProductCategoryRecord }) {
  if (category.visibleProductCount > 0) {
    return <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">On the website</span>;
  }

  return <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700">{category.productCount === 0 ? "No products yet" : "No visible products"}</span>;
}

export function CategoryTable({ categories }: { categories: ProductCategoryRecord[] }) {
  if (categories.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No categories yet. Create the first one.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-150 text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">
              Name
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Code
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Products
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Website
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Order
            </th>
            <th scope="col" className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {categories.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <p className="font-bold text-slate-900">{c.name.en}</p>
                {c.name.id && <p className="text-xs text-slate-500">{c.name.id}</p>}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{c.id}</td>
              <td className="px-4 py-3 text-slate-700">{c.productCount}</td>
              <td className="px-4 py-3">
                <Visibility category={c} />
              </td>
              <td className="px-4 py-3 text-slate-700">{c.sortOrder}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/categories/${c.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Pencil className="size-3.5" aria-hidden />
                  Edit <span className="sr-only">{c.name.en}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
