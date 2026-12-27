import { badge } from "@/components/shared/admin/styles";
import type { RfqFields } from "./schema";
import type { RfqStatus } from "./types";

export const STATUS_STYLE: Record<RfqStatus, { label: string; className: string }> = {
  new: { label: "New", className: badge.blue },
  contacted: { label: "Contacted", className: badge.yellow },
  quoted: { label: "Quoted", className: badge.violet },
  won: { label: "Won", className: badge.green },
  lost: { label: "Lost", className: badge.gray },
};

export const INCOTERM_LABELS: Record<RfqFields["incoterm"], string> = {
  FOB: "FOB Surabaya",
  CIF: "CIF (cost, insurance & freight)",
  CFR: "CFR (cost & freight)",
};

export const FREQUENCY_LABELS: Record<RfqFields["frequency"], string> = {
  "one-time": "One-time order",
  recurring: "Recurring / contract supply",
};

export const PAYMENT_LABELS: Record<RfqFields["paymentTerms"], string> = {
  tt: "T/T (bank transfer)",
  lc: "L/C at sight",
  tbd: "To be discussed",
};

export const LANGUAGE_LABELS = { en: "English", id: "Bahasa Indonesia" } as const;
