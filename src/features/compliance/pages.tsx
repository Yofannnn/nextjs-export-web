import { Plus } from "lucide-react";
import Link from "next/link";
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
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{info.plural}</h1>
          <p className="max-w-xl text-sm text-slate-500">{info.intro}</p>
        </div>
        <Link href={`${info.basePath}/new`} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
          <Plus className="size-4" aria-hidden />
          New {info.singular}
        </Link>
      </header>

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
      <h1 className="text-2xl font-extrabold text-slate-900">New {info.singular}</h1>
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
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit {info.singular}</h1>
        <p className="font-mono text-xs text-slate-500">{item.id}</p>
      </div>
      <ComplianceForm kind={kind} mode="edit" defaultValues={toComplianceFormValues(item)} productCount={item.productCount} />
    </div>
  );
}
