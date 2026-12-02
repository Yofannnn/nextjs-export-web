import { requireAdminPage } from "@/lib/requireAdminPage";
import { RfqFilters } from "@/features/rfq/RfqFilters";
import { RfqPager } from "@/features/rfq/RfqPager";
import { RfqTable } from "@/features/rfq/RfqTable";
import { countRfqsByStatus, listRfqs } from "@/features/rfq/server/service";
import { rfqStatuses } from "@/features/rfq/types";

export default async function AdminRfqsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
}) {
  await requireAdminPage();
  const params = await searchParams;

  const status = rfqStatuses.find((s) => s === params.status);
  const search = typeof params.q === "string" && params.q.trim() ? params.q.trim() : undefined;
  const page = typeof params.page === "string" ? Number.parseInt(params.page, 10) || 1 : 1;

  const [result, counts] = await Promise.all([listRfqs({ status, search, page }), countRfqsByStatus()]);
  const allInquiries = rfqStatuses.reduce((sum, s) => sum + counts[s], 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">Inquiries</h1>
        <p className="text-sm text-slate-500">{status || search ? `${result.total} of ${allInquiries} match, newest first.` : `${allInquiries} in total, newest first.`}</p>
      </header>

      <RfqFilters active={status} counts={counts} search={search} />
      <RfqTable rfqs={result.items} filtered={Boolean(status || search)} />
      <RfqPager page={result.page} pageCount={result.pageCount} pageSize={result.pageSize} total={result.total} status={status} search={search} />
    </div>
  );
}
