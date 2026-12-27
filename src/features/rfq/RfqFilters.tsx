import { buttonSecondary } from "@/components/shared/admin/styles";
import { inputClass } from "@/components/shared/FormField";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { STATUS_STYLE } from "./labels";
import { rfqStatuses, RfqStatus } from "./types";

export function RfqFilters({ active, counts, search }: { active?: RfqStatus; counts: Record<RfqStatus, number>; search?: string }) {
  const locale = useLocale();
  const total = rfqStatuses.reduce((sum, s) => sum + counts[s], 0);

  const hrefFor = (status: RfqStatus | undefined, keepSearch = true) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (keepSearch && search) params.set("q", search);
    const qs = params.toString();
    return qs ? `/admin/rfqs?${qs}` : `/admin/rfqs`;
  };

  const tabs = [{ status: undefined, label: "All", count: total }, ...rfqStatuses.map((s) => ({ status: s, label: STATUS_STYLE[s].label, count: counts[s] }))];

  return (
    <div className="space-y-4">
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = tab.status === active;
          return (
            <Link
              key={tab.label}
              href={hrefFor(tab.status)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${isActive ? "bg-fg text-page" : "border border-line text-fg-soft hover:text-fg"}`}
            >
              {tab.label}
              <span className={`rounded-sm px-1.5 text-xs tabular-nums ${isActive ? "bg-page/20" : "bg-page-alt"}`}>{tab.count}</span>
            </Link>
          );
        })}
      </nav>

      <form method="get" action={`/${locale}/admin/rfqs`} role="search" className="flex gap-2">
        {active && <input type="hidden" name="status" value={active} />}
        <label htmlFor="rfq-search" className="sr-only">
          Search inquiries
        </label>
        <input id="rfq-search" name="q" type="search" defaultValue={search} placeholder="Search company, buyer, email, product, country or reference" className={`${inputClass()} max-w-md`} />
        <button type="submit" className={buttonSecondary}>
          Search
        </button>
        {search && (
          <Link href={hrefFor(active, false)} className="flex items-center rounded-md px-3 text-sm font-semibold text-fg-soft hover:text-fg">
            Clear
          </Link>
        )}
      </form>
    </div>
  );
}
