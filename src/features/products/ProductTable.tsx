import Link from "next/link";
import Image from "next/image";
import { Package, Pencil } from "lucide-react";
import type { Product, ProductStatus } from "./types";

const STATUS_STYLE: Record<ProductStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-emerald-100 text-emerald-800" },
  "coming-soon": { label: "Coming soon", className: "bg-amber-100 text-amber-800" },
  draft: { label: "Draft", className: "bg-slate-200 text-slate-700" },
  archived: { label: "Archived", className: "bg-rose-100 text-rose-800" },
};

export function ProductTable({ products, categoryNames }: { products: Product[]; categoryNames: Record<string, string> }) {
  if (products.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No products yet. Create the first one.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-160 text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">
              Product
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Category
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Status
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              MOQ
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
          {products.map((p) => {
            const status = STATUS_STYLE[p.status];
            const cover = p.images[0];
            return (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-300">
                      {cover ? <Image src={cover.url} alt={cover.alt.en} width={50} height={50} loading="lazy" className="size-full object-cover" /> : <Package className="size-5" aria-hidden />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">{p.name.en}</p>
                      <p className="truncate font-mono text-xs text-slate-500">{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">{categoryNames[p.categoryId] ?? p.categoryId}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {p.moq.value} {p.moq.unit}
                </td>
                <td className="px-4 py-3 text-slate-700">{p.sortOrder}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Pencil className="size-3.5" aria-hidden />
                    Edit <span className="sr-only">{p.name.en}</span>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
