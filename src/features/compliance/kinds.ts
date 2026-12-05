import type { ComplianceKind } from "./types";

export const KINDS: Record<ComplianceKind, { singular: string; plural: string; basePath: string; intro: string }> = {
  certification: {
    singular: "certification",
    plural: "Certifications",
    basePath: "/admin/certifications",
    intro: "Standards the company holds, such as HACCP or Halal. You tick them per product in the product form.",
  },
  document: {
    singular: "export document",
    plural: "Export documents",
    basePath: "/admin/documents",
    intro: "Papers issued for each shipment, such as the phytosanitary or health certificate. You tick them per product in the product form.",
  },
};
