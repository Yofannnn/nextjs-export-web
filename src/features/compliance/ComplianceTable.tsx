import { Badge, DataTable, EmptyState } from "@/components/shared/admin/kit";
import { badge, buttonSmall } from "@/components/shared/admin/styles";
import { Link } from "@/i18n/navigation";
import { Pencil } from "lucide-react";
import { ComplianceKind, ComplianceRecord } from "./types";
import { KINDS } from "./kinds";

export function ComplianceTable({ kind, items }: { kind: ComplianceKind; items: ComplianceRecord[] }) {
  const info = KINDS[kind];

  if (items.length === 0) return <EmptyState>No {info.plural.toLowerCase()} yet. Create the first one.</EmptyState>;

  return (
    <DataTable columns={["Name", "Code", "Products", "Landing page", "Order", ""]}>
      {items.map((item) => (
        <tr key={item.id}>
          <td>
            <p className="font-semibold text-fg">{item.name.en}</p>
            {item.name.id && <p className="text-xs text-fg-soft">{item.name.id}</p>}
            {item.description?.en && <p className="mt-0.5 max-w-xs truncate text-xs text-fg-soft">{item.description.en}</p>}
          </td>
          <td className="font-mono text-xs text-fg-soft">{item.id}</td>
          <td className="tabular-nums">{item.productCount}</td>
          <td>
            <Badge tone={item.featured ? badge.green : badge.gray}>{item.featured ? "Shown" : "Not shown"}</Badge>
          </td>
          <td className="tabular-nums">{item.sortOrder}</td>
          <td className="text-right">
            <Link href={`${info.basePath}/${item.id}`} className={buttonSmall}>
              <Pencil className="size-3.5" aria-hidden />
              Edit <span className="sr-only">{item.name.en}</span>
            </Link>
          </td>
        </tr>
      ))}
    </DataTable>
  );
}
