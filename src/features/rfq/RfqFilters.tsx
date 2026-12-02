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
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                isActive ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
              <span className={`rounded-full px-1.5 text-xs font-bold ${isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>{tab.count}</span>
            </Link>
          );
        })}
      </nav>

      <form method="get" action={`/${locale}/admin/rfqs`} role="search" className="flex gap-2">
        {active && <input type="hidden" name="status" value={active} />}
        <label htmlFor="rfq-search" className="sr-only">
          Search inquiries
        </label>
        <input
          id="rfq-search"
          name="q"
          type="search"
          defaultValue={search}
          placeholder="Search company, buyer, email, product, country or reference"
          className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30"
        />
        <button type="submit" className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
          Search
        </button>
        {search && (
          <Link href={hrefFor(active, false)} className="flex items-center rounded-lg px-3 text-sm font-semibold text-slate-600 hover:text-slate-900">
            Clear
          </Link>
        )}
      </form>
    </div>
  );
}
