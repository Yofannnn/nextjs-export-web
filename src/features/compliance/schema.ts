import { z } from "zod";
import { codeField, numeric, optionalLocalized, requiredLocalized } from "@/lib/formSchema";
import { complianceIcons } from "./icons";

const iconChoices = ["", ...complianceIcons] as const;

export const complianceFormSchema = z.object({
  id: codeField("Code", 40),
  name: requiredLocalized(80),
  description: optionalLocalized(160),
  icon: z.enum(iconChoices, { message: "Choose one of the listed icons" }),
  featured: z.boolean(),
  sortOrder: numeric("Sort order", { integer: true, min: 0, max: 9999 }),
});

export type ComplianceFormType = z.infer<typeof complianceFormSchema>;
