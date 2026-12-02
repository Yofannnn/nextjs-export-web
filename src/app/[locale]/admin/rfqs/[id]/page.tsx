import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { formatDateTime } from "@/lib/format";
import { RfqDetails } from "@/features/rfq/RfqDetails";
import { RfqPipelineForm } from "@/features/rfq/RfqPipelineForm";
import { RfqStatusBadge } from "@/features/rfq/RfqStatusBadge";
import { mailtoLink, whatsappLink } from "@/features/rfq/links";
import { getRfqById } from "@/features/rfq/server/service";

export default async function AdminRfqDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const rfq = await getRfqById(id);
  if (!rfq) notFound();

  const whatsapp = whatsappLink(rfq);

  return (
    <div className="space-y-6">
      <Link href="/admin/rfqs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden />
        All inquiries
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold text-slate-900">{rfq.reference}</h1>
            <RfqStatusBadge status={rfq.status} />
          </div>
          <p className="text-sm text-slate-500">
            {rfq.company} · received {formatDateTime(rfq.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a href={mailtoLink(rfq)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
            <Mail className="size-4" aria-hidden />
            Reply by email
          </a>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <MessageCircle className="size-4" aria-hidden />
              WhatsApp
            </a>
          )}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RfqDetails rfq={rfq} />
        </div>

        <div className="space-y-6">
          <RfqPipelineForm key={rfq.id} rfqId={rfq.id} defaultStatus={rfq.status} defaultNote={rfq.internalNote ?? ""} />
          <p className="px-1 text-xs text-slate-500">Last updated {formatDateTime(rfq.updatedAt)}</p>
        </div>
      </div>
    </div>
  );
}
