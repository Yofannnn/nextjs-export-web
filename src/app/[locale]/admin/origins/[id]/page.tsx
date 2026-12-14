import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/requireAdminPage";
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
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Edit origin</h1>
        <p className="font-mono text-xs text-slate-500">{origin.id}</p>
      </div>
      <OriginForm mode="edit" defaultValues={toOriginFormValues(origin)} />
    </div>
  );
}
