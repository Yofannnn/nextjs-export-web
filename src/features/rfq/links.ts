import type { RfqRecord } from "./types";

export function mailtoLink(r: Pick<RfqRecord, "email" | "reference" | "productName" | "fullName" | "locale">): string {
  const subject = `Re: ${r.reference} - ${r.productName}`;
  const body =
    r.locale === "id"
      ? `Yth. ${r.fullName},\n\nTerima kasih atas permintaan Anda (${r.reference}) mengenai ${r.productName}.\n\n`
      : `Dear ${r.fullName},\n\nThank you for your inquiry ${r.reference} regarding ${r.productName}.\n\n`;
  return `mailto:${r.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function whatsappLink(r: Pick<RfqRecord, "phone" | "fullName" | "reference" | "productName">): string | null {
  const phone = r.phone.trim();
  if (!phone.startsWith("+")) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  const text = `Hello ${r.fullName}, this is regarding your inquiry ${r.reference} (${r.productName}).`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
