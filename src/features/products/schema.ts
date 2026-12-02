import { z } from "zod";
import { codeField, numeric, optionalLocalized, requiredLocalized } from "@/lib/formSchema";
import { ProductStatus, ShippingOption, StorageType } from "./types";

export const productStatuses = ["active", "coming-soon", "draft", "archived"] as const satisfies readonly ProductStatus[];
export const storageTypes = ["frozen", "chilled", "ambient"] as const satisfies readonly StorageType[];
export const shippingOptionList = ["dry-20ft", "dry-40ft", "reefer-20ft", "reefer-40ft", "flexibag", "air-freight"] as const satisfies readonly ShippingOption[];

export const productFormSchema = z
  .object({
    slug: codeField("Slug", 80),
    status: z.enum(productStatuses),
    categoryId: z.string().min(1, "Choose a category"),
    sortOrder: numeric("Sort order", { integer: true, min: 0, max: 9999 }),
    name: requiredLocalized(120),
    summary: requiredLocalized(400),
    originRegions: z.string().trim().min(1, "Add at least one region").max(200),
    originNote: optionalLocalized(120),
    moqValue: numeric("MOQ", { min: 0.1, max: 100000 }),
    moqNote: optionalLocalized(120),
    storage: z.enum(storageTypes),
    temperatureC: numeric("Temperature", { integer: true, min: -60, max: 40, optional: true }),
    shippingOptions: z.array(z.enum(shippingOptionList)).min(1, "Choose at least one shipping option"),
    yearRound: z.boolean(),
    months: z.array(z.string()),
    availabilityNote: optionalLocalized(120),
    certifications: z.array(z.string()),
    documents: z.array(z.string()),
    specs: z.array(
      z.object({
        label: requiredLocalized(60),
        value: requiredLocalized(200),
      }),
    ),
    images: z.array(
      z.object({
        url: z.string().trim().url("Enter a full URL starting with https://"),
        alt: requiredLocalized(150),
      }),
    ),
  })
  .superRefine((v, ctx) => {
    if (!v.yearRound && v.months.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["months"],
        message: "Pick at least one harvest month, or tick “Available year-round”",
      });
    }
  });

export type ProductFormType = z.infer<typeof productFormSchema>;
