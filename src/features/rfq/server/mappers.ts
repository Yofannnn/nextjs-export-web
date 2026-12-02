import { Rfq as RfqRow } from "@/generated/prisma/client";
import { fromDbEnum } from "@/lib/dbEnum";
import { RfqFields } from "../schema";
import { RfqRecord, RfqStatus } from "../types";

export function toRfqRecord(row: RfqRow): RfqRecord {
  return {
    id: row.id,
    reference: row.reference,
    status: fromDbEnum(row.status) as RfqStatus,
    fullName: row.fullName,
    company: row.company,
    email: row.email,
    phone: row.phone,
    country: row.country,
    productId: row.productId,
    productSlug: row.productSlug,
    productName: row.productName,
    volume: row.volume,
    incoterm: row.incoterm,
    frequency: fromDbEnum(row.frequency) as RfqFields["frequency"],
    paymentTerms: fromDbEnum(row.paymentTerms) as RfqFields["paymentTerms"],
    message: row.message,
    locale: row.locale === "id" ? "id" : "en",
    internalNote: row.internalNote,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
