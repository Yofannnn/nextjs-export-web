import type { Localized } from "@/lib/localized";

export type ComplianceItem = {
  id: string;
  name: Localized;
  description?: Localized;
  icon?: string;
  featured: boolean;
};

export type ComplianceNames = {
  certifications: Record<string, Localized>;
  documents: Record<string, Localized>;
};

export type ComplianceKind = "certification" | "document";

export type ComplianceRecord = ComplianceItem & {
  sortOrder: number;
  productCount: number;
};

export interface ComplianceInput extends ComplianceItem {
  sortOrder: number;
}
