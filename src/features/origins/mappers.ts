import type { OriginFormType } from "./schema";
import type { OriginInput, OriginRecord } from "./types";

export function emptyOriginForm(nextSortOrder = 0): OriginFormType {
  return {
    id: "",
    zone: { en: "", id: "" },
    name: { en: "", id: "" },
    area: { en: "", id: "" },
    items: [{ en: "", id: "" }],
    icon: "coffee",
    tone: "emerald",
    sortOrder: String(nextSortOrder),
  };
}

export function toOriginFormValues(record: OriginRecord): OriginFormType {
  return {
    id: record.id,
    zone: { en: record.zone.en, id: record.zone.id },
    name: { en: record.name.en, id: record.name.id },
    area: { en: record.area.en, id: record.area.id },
    items: record.items.map((item) => ({ en: item.en, id: item.id })),
    icon: record.icon,
    tone: record.tone,
    sortOrder: String(record.sortOrder),
  };
}

export function toOriginInput(v: OriginFormType): OriginInput {
  const text = (value: { en: string; id: string }) => ({ en: value.en.trim(), id: value.id.trim() });

  return {
    id: v.id.trim(),
    zone: text(v.zone),
    name: text(v.name),
    area: text(v.area),
    items: v.items.map(text),
    icon: v.icon,
    tone: v.tone,
    sortOrder: Number(v.sortOrder.trim().replace(",", ".")),
  };
}
