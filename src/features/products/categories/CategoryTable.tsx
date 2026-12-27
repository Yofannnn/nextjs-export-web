import { Badge, DataTable, EmptyState } from "@/components/shared/admin/kit";
import { badge, buttonSmall } from "@/components/shared/admin/styles";
import { Link } from "@/i18n/navigation";
import { Pencil } from "lucide-react";
import type { ProductCategoryRecord } from "./types";

function Visibility({ category }: { category: ProductCategoryRecord }) {
  if (category.visibleProductCount > 0) return <Badge tone={badge.green}>On the website</Badge>;

  return <Badge tone={badge.gray}>{category.productCount === 0 ? "No products yet" : "No visible products"}</Badge>;
}

export function CategoryTable({ categories }: { categories: ProductCategoryRecord[] }) {
  if (categories.length === 0) return <EmptyState>No categories yet. Create the first one.</EmptyState>;

  return (
    <DataTable columns={["Name", "Code", "Products", "Website", "Order", ""]}>
      {categories.map((c) => (
        <tr key={c.id}>
          <td>
            <p className="font-semibold text-fg">{c.name.en}</p>
            {c.name.id && <p className="text-xs text-fg-soft">{c.name.id}</p>}
          </td>
          <td className="font-mono text-xs text-fg-soft">{c.id}</td>
          <td className="tabular-nums">{c.productCount}</td>
          <td>
            <Visibility category={c} />
          </td>
          <td className="tabular-nums">{c.sortOrder}</td>
          <td className="text-right">
            <Link href={`/admin/categories/${c.id}`} className={buttonSmall}>
              <Pencil className="size-3.5" aria-hidden />
              Edit <span className="sr-only">{c.name.en}</span>
            </Link>
          </td>
        </tr>
      ))}
    </DataTable>
  );
}
