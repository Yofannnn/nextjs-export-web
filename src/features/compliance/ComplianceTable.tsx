import Link from "next/link";
import { Pencil } from "lucide-react";
import { ComplianceKind, ComplianceRecord } from "./types";
import { KINDS } from "./kinds";

export function ComplianceTable({ kind, items }: { kind: ComplianceKind; items: ComplianceRecord[] }) {
  const info = KINDS[kind];

  if (items.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No {info.plural.toLowerCase()} yet. Create the first one.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-160 text-left text-sm">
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
              Landing page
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
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <p className="font-bold text-slate-900">{item.name.en}</p>
                {item.name.id && <p className="text-xs text-slate-500">{item.name.id}</p>}
                {item.description?.en && <p className="mt-0.5 max-w-xs truncate text-xs text-slate-400">{item.description.en}</p>}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.id}</td>
              <td className="px-4 py-3 text-slate-700">{item.productCount}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.featured ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                  {item.featured ? "Shown" : "Not shown"}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-700">{item.sortOrder}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`${info.basePath}/${item.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Pencil className="size-3.5" aria-hidden />
                  Edit <span className="sr-only">{item.name.en}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
