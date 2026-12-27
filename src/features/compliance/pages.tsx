import { NewLink, PageHeader } from "@/components/shared/admin/kit";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { emptyComplianceForm, toComplianceFormValues } from "./mappers";
import { getComplianceAdmin, listComplianceAdmin } from "./server/service";
import { ComplianceKind } from "./types";
import { ComplianceForm } from "./ComplianceForm";
import { ComplianceTable } from "./ComplianceTable";
import { KINDS } from "./kinds";

export async function ComplianceListPage({ kind }: { kind: ComplianceKind }) {
  await requireAdminPage();
  const info = KINDS[kind];
  const items = await listComplianceAdmin(kind);

  return (
    <div className="space-y-6">
      <PageHeader title={info.plural} description={info.intro} action={<NewLink href={`${info.basePath}/new`}>New {info.singular}</NewLink>} />

      <ComplianceTable kind={kind} items={items} />
    </div>
  );
}

export async function ComplianceNewPage({ kind }: { kind: ComplianceKind }) {
  await requireAdminPage();
  const info = KINDS[kind];
  const existing = await listComplianceAdmin(kind);
  const nextSortOrder = existing.reduce((max, item) => Math.max(max, item.sortOrder + 1), 0);

  return (
    <div className="space-y-6">
      <PageHeader title={`New ${info.singular}`} />
      <ComplianceForm kind={kind} mode="create" defaultValues={emptyComplianceForm(nextSortOrder)} />
    </div>
  );
}

export async function ComplianceEditPage({ kind, id }: { kind: ComplianceKind; id: string }) {
  await requireAdminPage();
  const info = KINDS[kind];
  const item = await getComplianceAdmin(kind, id);
  if (!item) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title={`Edit ${info.singular}`} description={<span className="font-mono">{item.id}</span>} />
      <ComplianceForm kind={kind} mode="edit" defaultValues={toComplianceFormValues(item)} productCount={item.productCount} />
    </div>
  );
}
