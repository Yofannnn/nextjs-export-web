import { notFound } from "next/navigation";
import { Mail, MessageCircle } from "lucide-react";
import { requireAdminPage } from "@/lib/requireAdminPage";
import { formatDateTime } from "@/lib/format";
import { BackLink, PageHeader } from "@/components/shared/admin/kit";
import { buttonPrimary, buttonSecondary } from "@/components/shared/admin/styles";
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
      <BackLink href="/admin/rfqs">All inquiries</BackLink>

      <PageHeader
        title={rfq.reference}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <RfqStatusBadge status={rfq.status} />
            {rfq.company} · received {formatDateTime(rfq.createdAt)}
          </span>
        }
        action={
          <div className="flex flex-wrap gap-2">
            <a href={mailtoLink(rfq)} className={buttonPrimary}>
              <Mail className="size-4" aria-hidden />
              Reply by email
            </a>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
                <MessageCircle className="size-4" aria-hidden />
                WhatsApp
              </a>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RfqDetails rfq={rfq} />
        </div>

        <div className="space-y-6">
          <RfqPipelineForm key={rfq.id} rfqId={rfq.id} defaultStatus={rfq.status} defaultNote={rfq.internalNote ?? ""} />
          <p className="px-1 text-xs text-fg-soft">Last updated {formatDateTime(rfq.updatedAt)}</p>
        </div>
      </div>
    </div>
  );
}
