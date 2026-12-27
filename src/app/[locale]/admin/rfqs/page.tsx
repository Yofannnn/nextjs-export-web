import { requireAdminPage } from "@/lib/requireAdminPage";
import { PageHeader } from "@/components/shared/admin/kit";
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
      <PageHeader title="Inquiries" description={status || search ? `${result.total} of ${allInquiries} match, newest first.` : `${allInquiries} in total, newest first.`} />

      <RfqFilters active={status} counts={counts} search={search} />
      <RfqTable rfqs={result.items} filtered={Boolean(status || search)} />
      <RfqPager page={result.page} pageCount={result.pageCount} pageSize={result.pageSize} total={result.total} status={status} search={search} />
    </div>
  );
}
