import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { PageHeader } from "@/components/shared/admin/kit";
import { toOriginFormValues } from "@/features/origins/mappers";
import { OriginForm } from "@/features/origins/OriginForm";
import { getOriginById } from "@/features/origins/server/service";

export default async function EditOriginPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const origin = await getOriginById(id);
  if (!origin) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title="Edit origin" description={<span className="font-mono">{origin.id}</span>} />
      <OriginForm mode="edit" defaultValues={toOriginFormValues(origin)} />
    </div>
  );
}
