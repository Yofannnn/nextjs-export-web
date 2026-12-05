export const complianceIcons = ["shield", "leaf", "sprout", "health", "anchor", "badge"] as const;
export type ComplianceIconKey = (typeof complianceIcons)[number];

export const COMPLIANCE_ICON_LABELS: Record<ComplianceIconKey, string> = {
  shield: "Shield (standards such as HACCP)",
  leaf: "Leaf (organic)",
  sprout: "Sprout (plants)",
  health: "Health (quality control)",
  anchor: "Anchor (fishing, sea)",
  badge: "Badge (approvals such as Halal)",
};
