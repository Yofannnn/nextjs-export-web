import { Eye } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatDateTime } from "@/lib/format";
import { RfqRecord } from "./types";
import { RfqStatusBadge } from "./RfqStatusBadge";

export function RfqTable({ rfqs, filtered }: { rfqs: RfqRecord[]; filtered: boolean }) {
  if (rfqs.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        {filtered ? "No inquiries match this filter." : "No inquiries yet. They appear here as soon as a buyer submits the form."}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-190 text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">
              Received
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Buyer
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Product
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Terms
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Status
            </th>
            <th scope="col" className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rfqs.map((r) => {
            const isNew = r.status === "new";
            return (
              <tr key={r.id} className="align-top hover:bg-slate-50">
                <td className="px-4 py-3 whitespace-nowrap">
                  <p className={isNew ? "font-bold text-slate-900" : "text-slate-700"}>{formatDateTime(r.createdAt)}</p>
                  <p className="font-mono text-xs text-slate-500">{r.reference}</p>
                </td>
                <td className="px-4 py-3">
                  <p className={isNew ? "font-bold text-slate-900" : "font-semibold text-slate-800"}>{r.company}</p>
                  <p className="text-xs text-slate-500">
                    {r.fullName} · {r.country}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-slate-800">{r.productName}</p>
                  <p className="text-xs text-slate-500">{r.volume || "Volume not given"}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <p>{r.incoterm}</p>
                  <p>{r.frequency === "recurring" ? "Recurring" : "One-time"}</p>
                </td>
                <td className="px-4 py-3">
                  <RfqStatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/rfqs/${r.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100">
                    <Eye className="size-3.5" aria-hidden />
                    View <span className="sr-only">inquiry {r.reference}</span>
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
