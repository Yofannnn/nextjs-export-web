import { Link } from "@/i18n/navigation";
import { Section } from "@/components/shared/FormField";
import { RfqRecord } from "./types";
import { FREQUENCY_LABELS, INCOTERM_LABELS, LANGUAGE_LABELS, PAYMENT_LABELS } from "./labels";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-4 py-3 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="col-span-2 font-semibold wrap-break-word text-slate-900">{children}</dd>
    </div>
  );
}

export function RfqDetails({ rfq }: { rfq: RfqRecord }) {
  return (
    <div className="space-y-6">
      <Section title="Request" description="Exactly what the buyer submitted.">
        <dl className="divide-y divide-slate-100">
          <Row label="Product">
            {rfq.productId ? (
              <Link href={`/admin/products/${rfq.productId}`} className="text-emerald-700 underline-offset-2 hover:underline">
                {rfq.productName}
              </Link>
            ) : (
              <>
                {rfq.productName} <span className="text-xs font-normal text-slate-400">(product no longer exists)</span>
              </>
            )}
          </Row>
          <Row label="Target volume">{rfq.volume || <span className="font-normal text-slate-400">Not given</span>}</Row>
          <Row label="Incoterm">{INCOTERM_LABELS[rfq.incoterm]}</Row>
          <Row label="Destination country">{rfq.country}</Row>
          <Row label="Order type">{FREQUENCY_LABELS[rfq.frequency]}</Row>
          <Row label="Payment terms">{PAYMENT_LABELS[rfq.paymentTerms]}</Row>
          <Row label="Site language">{LANGUAGE_LABELS[rfq.locale]}</Row>
        </dl>

        <div>
          <h3 className="mb-2 text-xs font-bold uppercase text-slate-700">Message</h3>
          {rfq.message ? (
            <p className="rounded-lg bg-slate-50 p-4 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap text-slate-800">{rfq.message}</p>
          ) : (
            <p className="text-sm text-slate-400">The buyer left no message.</p>
          )}
        </div>
      </Section>

      <Section title="Buyer">
        <dl className="divide-y divide-slate-100">
          <Row label="Name">{rfq.fullName}</Row>
          <Row label="Company">{rfq.company}</Row>
          <Row label="Email">
            <a href={`mailto:${rfq.email}`} className="text-emerald-700 underline-offset-2 hover:underline">
              {rfq.email}
            </a>
          </Row>
          <Row label="Phone / WhatsApp">{rfq.phone}</Row>
        </dl>
      </Section>
    </div>
  );
}
