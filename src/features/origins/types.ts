import type { Localized } from "@/lib/localized";
import type { OriginIconKey, OriginToneKey } from "./constants";

export interface OriginHub {
  id: string;
  icon: OriginIconKey;
  tone: OriginToneKey;
  zone: Localized;
  name: Localized;
  area: Localized;
  items: Localized[];
}

export interface OriginInput extends OriginHub {
  sortOrder: number;
}

export interface OriginRecord extends OriginHub {
  sortOrder: number;
}
