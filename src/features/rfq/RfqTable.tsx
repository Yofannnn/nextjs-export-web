import { DataTable, EmptyState } from "@/components/shared/admin/kit";
import { buttonSmall } from "@/components/shared/admin/styles";
import { Eye } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatDateTime } from "@/lib/format";
import { RfqRecord } from "./types";
import { RfqStatusBadge } from "./RfqStatusBadge";

export function RfqTable({ rfqs, filtered }: { rfqs: RfqRecord[]; filtered: boolean }) {
  if (rfqs.length === 0) {
    return <EmptyState>{filtered ? "No inquiries match this filter." : "No inquiries yet. They appear here as soon as a buyer submits the form."}</EmptyState>;
  }

  return (
    <DataTable columns={["Received", "Buyer", "Product", "Terms", "Status", ""]}>
      {rfqs.map((r) => {
        const isNew = r.status === "new";
        return (
          <tr key={r.id} className="align-top">
            <td className="whitespace-nowrap">
              <p className={isNew ? "font-bold text-fg" : "text-fg-soft"}>{formatDateTime(r.createdAt)}</p>
              <p className="font-mono text-xs text-fg-soft">{r.reference}</p>
            </td>
            <td>
              <p className={isNew ? "font-bold text-fg" : "font-semibold text-fg"}>{r.company}</p>
              <p className="text-xs text-fg-soft">
                {r.fullName} · {r.country}
              </p>
            </td>
            <td>
              <p>{r.productName}</p>
              <p className="text-xs text-fg-soft">{r.volume || "Volume not given"}</p>
            </td>
            <td className="text-xs text-fg-soft">
              <p>{r.incoterm}</p>
              <p>{r.frequency === "recurring" ? "Recurring" : "One-time"}</p>
            </td>
            <td>
              <RfqStatusBadge status={r.status} />
            </td>
            <td className="text-right">
              <Link href={`/admin/rfqs/${r.id}`} className={buttonSmall}>
                <Eye className="size-3.5" aria-hidden />
                View <span className="sr-only">inquiry {r.reference}</span>
              </Link>
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
}
