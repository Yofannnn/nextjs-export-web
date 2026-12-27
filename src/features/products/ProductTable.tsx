import { Badge, DataTable, EmptyState } from "@/components/shared/admin/kit";
import { badge, buttonSmall } from "@/components/shared/admin/styles";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { Package, Pencil } from "lucide-react";
import type { Product, ProductStatus } from "./types";

const STATUS_STYLE: Record<ProductStatus, { label: string; tone: string }> = {
  active: { label: "Active", tone: badge.green },
  "coming-soon": { label: "Coming soon", tone: badge.yellow },
  draft: { label: "Draft", tone: badge.gray },
  archived: { label: "Archived", tone: badge.red },
};

export function ProductTable({ products, categoryNames }: { products: Product[]; categoryNames: Record<string, string> }) {
  if (products.length === 0) return <EmptyState>No products yet. Create the first one.</EmptyState>;

  return (
    <DataTable columns={["Product", "Category", "Status", "MOQ", "Order", ""]}>
      {products.map((p) => {
        const status = STATUS_STYLE[p.status];
        const cover = p.images[0];
        return (
          <tr key={p.id}>
            <td>
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-page-alt text-fg/25">
                  {cover ? <Image src={cover.url} alt={cover.alt.en} width={50} height={50} loading="lazy" className="size-full object-cover" /> : <Package className="size-5" aria-hidden />}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-fg">{p.name.en}</p>
                  <p className="truncate font-mono text-xs text-fg-soft">{p.slug}</p>
                </div>
              </div>
            </td>
            <td>{categoryNames[p.categoryId] ?? p.categoryId}</td>
            <td>
              <Badge tone={status.tone}>{status.label}</Badge>
            </td>
            <td className="tabular-nums">
              {p.moq.value} {p.moq.unit}
            </td>
            <td className="tabular-nums">{p.sortOrder}</td>
            <td className="text-right">
              <Link href={`/admin/products/${p.id}`} className={buttonSmall}>
                <Pencil className="size-3.5" aria-hidden />
                Edit <span className="sr-only">{p.name.en}</span>
              </Link>
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
}
