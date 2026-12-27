import { requireAdminPage } from "@/lib/requireAdminPage";
import { PageHeader } from "@/components/shared/admin/kit";
import { emptyOriginForm } from "@/features/origins/mappers";
import { OriginForm } from "@/features/origins/OriginForm";
import { listOriginsAdmin } from "@/features/origins/server/service";

export default async function NewOriginPage() {
  await requireAdminPage();
  const existing = await listOriginsAdmin();
  const nextSortOrder = existing.reduce((max, o) => Math.max(max, o.sortOrder + 1), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="New origin" />
      <OriginForm mode="create" defaultValues={emptyOriginForm(nextSortOrder)} />
    </div>
  );
}
