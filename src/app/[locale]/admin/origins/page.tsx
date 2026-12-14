import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { OriginTable } from "@/features/origins/OriginTable";
import { listOriginsAdmin } from "@/features/origins/server/service";

export default async function AdminOriginsPage() {
  await requireAdminPage();
  const origins = await listOriginsAdmin();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Origins</h1>
          <p className="max-w-xl text-sm text-slate-500">Supply hubs shown as cards in the “Supply Corridor” section and as a list in the website footer.</p>
        </div>
        <Link href="/admin/origins/new" className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
          <Plus className="size-4" aria-hidden />
          New origin
        </Link>
      </header>

      <OriginTable origins={origins} />
    </div>
  );
}
