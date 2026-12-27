import { DataTable, EmptyState } from "@/components/shared/admin/kit";
import { buttonSmall } from "@/components/shared/admin/styles";
import { Link } from "@/i18n/navigation";
import { Pencil } from "lucide-react";
import { OriginRecord } from "./types";

export function OriginTable({ origins }: { origins: OriginRecord[] }) {
  if (origins.length === 0) return <EmptyState>No origins yet. Create the first one.</EmptyState>;

  return (
    <DataTable columns={["Hub", "Code", "Zone", "Commodities", "Order", ""]}>
      {origins.map((o) => (
        <tr key={o.id}>
          <td>
            <p className="font-semibold text-fg">{o.name.en}</p>
            <p className="text-xs text-fg-soft">{o.area.en}</p>
          </td>
          <td className="font-mono text-xs text-fg-soft">{o.id}</td>
          <td>{o.zone.en}</td>
          <td className="tabular-nums">{o.items.length}</td>
          <td className="tabular-nums">{o.sortOrder}</td>
          <td className="text-right">
            <Link href={`/admin/origins/${o.id}`} className={buttonSmall}>
              <Pencil className="size-3.5" aria-hidden />
              Edit <span className="sr-only">{o.name.en}</span>
            </Link>
          </td>
        </tr>
      ))}
    </DataTable>
  );
}
