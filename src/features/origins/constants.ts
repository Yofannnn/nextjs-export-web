export const originIcons = ["coffee", "waves", "fish"] as const;
export type OriginIconKey = (typeof originIcons)[number];

export const ORIGIN_ICON_LABELS: Record<OriginIconKey, string> = {
  coffee: "Coffee (highland, plantation)",
  waves: "Waves (sea, coast)",
  fish: "Fish (aquaculture, fisheries)",
};

export const originTones = ["emerald", "blue", "gold"] as const;
export type OriginToneKey = (typeof originTones)[number];

export const ORIGIN_TONE_LABELS: Record<OriginToneKey, string> = {
  emerald: "Green",
  blue: "Blue",
  gold: "Gold",
};

export const MAX_ORIGIN_ITEMS = 8;

export const isOriginIcon = (value: string): value is OriginIconKey => (originIcons as readonly string[]).includes(value);

export const isOriginTone = (value: string): value is OriginToneKey => (originTones as readonly string[]).includes(value);
