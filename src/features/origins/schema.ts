import { z } from "zod";
import { codeField, numeric, requiredLocalized } from "@/lib/formSchema";
import { MAX_ORIGIN_ITEMS, originIcons, originTones } from "./constants";

export const originFormSchema = z.object({
  id: codeField("Code", 60),
  zone: requiredLocalized(40),
  name: requiredLocalized(60),
  area: requiredLocalized(80),
  items: z.array(requiredLocalized(100)).min(1, "Add at least one commodity").max(MAX_ORIGIN_ITEMS, `Keep it to ${MAX_ORIGIN_ITEMS} commodities or fewer`),
  icon: z.enum(originIcons, { message: "Choose one of the listed icons" }),
  tone: z.enum(originTones, { message: "Choose one of the listed colors" }),
  sortOrder: numeric("Sort order", { integer: true, min: 0, max: 9999 }),
});

export type OriginFormType = z.infer<typeof originFormSchema>;
