import { requireAdminPage } from "@/lib/requireAdminPage";
import { emptyOriginForm } from "@/features/origins/mappers";
import { OriginForm } from "@/features/origins/OriginForm";
import { listOriginsAdmin } from "@/features/origins/server/service";

export default async function NewOriginPage() {
  await requireAdminPage();
  const existing = await listOriginsAdmin();
  const nextSortOrder = existing.reduce((max, o) => Math.max(max, o.sortOrder + 1), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">New origin</h1>
      <OriginForm mode="create" defaultValues={emptyOriginForm(nextSortOrder)} />
    </div>
  );
}
