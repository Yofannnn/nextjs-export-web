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
