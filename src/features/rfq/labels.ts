import type { RfqFields } from "./schema";
import type { RfqStatus } from "./types";

export const STATUS_STYLE: Record<RfqStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-blue-100 text-blue-800" },
  contacted: { label: "Contacted", className: "bg-amber-100 text-amber-800" },
  quoted: { label: "Quoted", className: "bg-violet-100 text-violet-800" },
  won: { label: "Won", className: "bg-emerald-100 text-emerald-800" },
  lost: { label: "Lost", className: "bg-slate-200 text-slate-700" },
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
