import Link from "next/link";
import { Pencil } from "lucide-react";
import { OriginRecord } from "./types";

export function OriginTable({ origins }: { origins: OriginRecord[] }) {
  if (origins.length === 0) {
    return <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No origins yet. Create the first one.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-150 text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">
              Hub
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Code
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Zone
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Commodities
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
          {origins.map((o) => (
            <tr key={o.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <p className="font-bold text-slate-900">{o.name.en}</p>
                <p className="text-xs text-slate-500">{o.area.en}</p>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{o.id}</td>
              <td className="px-4 py-3 text-slate-700">{o.zone.en}</td>
              <td className="px-4 py-3 text-slate-700">{o.items.length}</td>
              <td className="px-4 py-3 text-slate-700">{o.sortOrder}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/origins/${o.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100">
                  <Pencil className="size-3.5" aria-hidden />
                  Edit <span className="sr-only">{o.name.en}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
