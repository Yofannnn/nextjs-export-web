import { requireAdminPage } from "@/lib/requireAdminPage";
import { NewLink, PageHeader } from "@/components/shared/admin/kit";
import { OriginTable } from "@/features/origins/OriginTable";
import { listOriginsAdmin } from "@/features/origins/server/service";

export default async function AdminOriginsPage() {
  await requireAdminPage();
  const origins = await listOriginsAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Origins"
        description="Supply hubs shown as cards in the “Supply Corridor” section and as a list in the website footer."
        action={<NewLink href="/admin/origins/new">New origin</NewLink>}
      />

      <OriginTable origins={origins} />
    </div>
  );
}
