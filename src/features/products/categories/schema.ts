import { z } from "zod";
import { codeField, numeric, requiredLocalized } from "@/lib/formSchema";

export const categoryFormSchema = z.object({
  id: codeField("Code", 40),
  name: requiredLocalized(60),
  sortOrder: numeric("Sort order", { integer: true, min: 0, max: 9999 }),
});

export type CategoryFormType = z.infer<typeof categoryFormSchema>;
