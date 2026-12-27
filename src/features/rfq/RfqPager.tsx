import { buttonSmall } from "@/components/shared/admin/styles";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { RfqStatus } from "./types";

export function RfqPager({ page, pageCount, pageSize, total, status, search }: { page: number; pageCount: number; pageSize: number; total: number; status?: RfqStatus; search?: string }) {
  if (total === 0) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const hrefFor = (target: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("q", search);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/admin/rfqs?${qs}` : "/admin/rfqs";
  };

  const linkClass = buttonSmall;
  const disabledClass = `${buttonSmall} pointer-events-none opacity-40`;

  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-fg-soft">
        Showing {from}-{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} rel="prev" className={linkClass}>
            <ChevronLeft className="size-4" aria-hidden />
            Previous
          </Link>
        ) : (
          <span aria-disabled="true" className={disabledClass}>
            <ChevronLeft className="size-4" aria-hidden />
            Previous
          </span>
        )}
        <span className="px-1 text-sm text-fg-soft">
          Page {page} of {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={hrefFor(page + 1)} rel="next" className={linkClass}>
            Next
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span aria-disabled="true" className={disabledClass}>
            Next
            <ChevronRight className="size-4" aria-hidden />
          </span>
        )}
      </div>
    </nav>
  );
}
