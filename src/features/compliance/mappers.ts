import { Localized } from "@/lib/localized";
import { complianceIcons, ComplianceIconKey } from "./icons";
import { ComplianceFormType } from "./schema";
import { ComplianceInput } from "./types";

export function emptyComplianceForm(nextSortOrder = 0): ComplianceFormType {
  return {
    id: "",
    name: { en: "", id: "" },
    description: { en: "", id: "" },
    icon: "",
    featured: false,
    sortOrder: String(nextSortOrder),
  };
}

export function toComplianceFormValues(item: { id: string; name: Localized; description?: Localized; icon?: string; featured: boolean; sortOrder: number }): ComplianceFormType {
  const icon: ComplianceIconKey | "" = item.icon && (complianceIcons as readonly string[]).includes(item.icon) ? (item.icon as ComplianceIconKey) : "";

  return {
    id: item.id,
    name: { en: item.name.en, id: item.name.id },
    description: { en: item.description?.en ?? "", id: item.description?.id ?? "" },
    icon,
    featured: item.featured,
    sortOrder: String(item.sortOrder),
  };
}

export function toComplianceInput(v: ComplianceFormType): ComplianceInput {
  const en = v.description.en.trim();
  const id = v.description.id.trim();

  return {
    id: v.id.trim(),
    name: { en: v.name.en.trim(), id: v.name.id.trim() },
    description: en || id ? { en, id } : undefined,
    icon: v.icon === "" ? undefined : v.icon,
    featured: v.featured,
    sortOrder: Number(v.sortOrder.trim().replace(",", ".")),
  };
}
