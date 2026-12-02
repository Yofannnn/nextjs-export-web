import type { RfqFields } from "./schema";

export const rfqStatuses = ["new", "contacted", "quoted", "won", "lost"] as const;
export type RfqStatus = (typeof rfqStatuses)[number];

export type RfqRecord = {
  id: string;
  reference: string;
  status: RfqStatus;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  productId: string | null;
  productSlug: string;
  productName: string;
  volume: string;
  incoterm: RfqFields["incoterm"];
  frequency: RfqFields["frequency"];
  paymentTerms: RfqFields["paymentTerms"];
  message: string;
  locale: "en" | "id";
  internalNote: string | null;
  createdAt: Date;
  updatedAt: Date;
};
