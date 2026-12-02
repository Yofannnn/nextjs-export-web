import { z } from "zod";
import { Prisma, ProductStatus as DbProductStatus, ShippingOption as DbShippingOption, StorageType as DbStorageType } from "@/generated/prisma/client";
import { Localized } from "@/lib/localized";
import { fromDbEnum, toDbEnum } from "@/lib/dbEnum";
import { Product, ProductInput, ProductStatus, ShippingOption, StorageType } from "./types";
import { ProductFormType } from "./schema";

const emptyLocalized = () => ({ en: "", id: "" });
const toLocalizedFormValue = (l?: Localized) => ({ en: l?.en ?? "", id: l?.id ?? "" });

export function emptyProductForm(): ProductFormType {
  return {
    slug: "",
    status: "draft",
    categoryId: "",
    sortOrder: "0",
    name: emptyLocalized(),
    summary: emptyLocalized(),
    originRegions: "",
    originNote: emptyLocalized(),
    moqValue: "",
    moqNote: emptyLocalized(),
    storage: "ambient",
    temperatureC: "",
    shippingOptions: [],
    yearRound: true,
    months: [],
    availabilityNote: emptyLocalized(),
    certifications: [],
    documents: [],
    specs: [],
    images: [],
  };
}

export function toFormValues(p: Product | Omit<Product, "id">): ProductFormType {
  return {
    slug: p.slug,
    status: p.status,
    categoryId: p.categoryId,
    sortOrder: String(p.sortOrder),
    name: toLocalizedFormValue(p.name),
    summary: toLocalizedFormValue(p.summary),
    originRegions: p.origin.regions.join(", "),
    originNote: toLocalizedFormValue(p.origin.note),
    moqValue: String(p.moq.value),
    moqNote: toLocalizedFormValue(p.moq.note),
    storage: p.shipping.storage,
    temperatureC: p.shipping.temperatureC === undefined ? "" : String(p.shipping.temperatureC),
    shippingOptions: [...p.shipping.options],
    yearRound: p.availability.yearRound,
    months: (p.availability.months ?? []).map(String),
    availabilityNote: toLocalizedFormValue(p.availability.note),
    certifications: [...p.certifications],
    documents: [...p.documents],
    specs: p.specs.map((s) => ({ label: toLocalizedFormValue(s.label), value: toLocalizedFormValue(s.value) })),
    images: p.images.map((img) => ({ url: img.url, alt: toLocalizedFormValue(img.alt) })),
  };
}

const num = (text: string) => Number(text.trim().replace(",", "."));
const normalizeLocalized = (v: { en: string; id: string }): Localized => ({ en: v.en.trim(), id: v.id.trim() });
const optionalLocalizedValue = (v: { en: string; id: string }): Localized | undefined => (v.en.trim() || v.id.trim() ? normalizeLocalized(v) : undefined);

export function toProductInput(v: ProductFormType): ProductInput {
  const months = v.months.map(Number).sort((a, b) => a - b);

  return {
    slug: v.slug.trim(),
    status: v.status,
    sortOrder: num(v.sortOrder),
    categoryId: v.categoryId,
    name: normalizeLocalized(v.name),
    summary: normalizeLocalized(v.summary),
    images: v.images.map((img) => ({ url: img.url.trim(), alt: normalizeLocalized(img.alt) })),
    origin: {
      regions: v.originRegions
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean),
      note: optionalLocalizedValue(v.originNote),
    },
    moq: { value: num(v.moqValue), unit: "MT", note: optionalLocalizedValue(v.moqNote) },
    shipping: {
      storage: v.storage,
      temperatureC: v.temperatureC.trim() === "" ? undefined : num(v.temperatureC),
      options: [...v.shippingOptions],
    },
    certifications: [...v.certifications],
    documents: [...v.documents],
    specs: v.specs.map((s) => ({ label: normalizeLocalized(s.label), value: normalizeLocalized(s.value) })),
    availability: {
      yearRound: v.yearRound,
      months: months.length > 0 ? months : undefined,
      note: optionalLocalizedValue(v.availabilityNote),
    },
  };
}

export const productInclude = {
  images: { orderBy: { sortOrder: "asc" } },
  certifications: { orderBy: { certification: { sortOrder: "asc" } } },
  documents: { orderBy: { document: { sortOrder: "asc" } } },
} satisfies Prisma.ProductInclude;

export type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const localizedSchema = z.object({ en: z.string(), id: z.string().default("") });
const specsSchema = z.array(z.object({ label: localizedSchema, value: localizedSchema }));
const parseLocalized = (value: unknown): Localized => localizedSchema.parse(value);
const parseOptionalLocalized = (value: unknown): Localized | undefined => (value === null || value === undefined ? undefined : localizedSchema.parse(value));

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    status: fromDbEnum(row.status) as ProductStatus,
    sortOrder: row.sortOrder,
    categoryId: row.categoryId,
    name: parseLocalized(row.name),
    summary: parseLocalized(row.summary),
    images: row.images.map((img) => ({ url: img.url, alt: parseLocalized(img.alt) })),
    origin: { regions: row.originRegions, note: parseOptionalLocalized(row.originNote) },
    moq: { value: row.moqValue, unit: row.moqUnit as "MT", note: parseOptionalLocalized(row.moqNote) },
    shipping: {
      storage: fromDbEnum(row.storage) as StorageType,
      temperatureC: row.temperatureC ?? undefined,
      options: row.shippingOptions.map((o) => fromDbEnum(o) as ShippingOption),
    },
    certifications: row.certifications.map((link) => link.certificationId),
    documents: row.documents.map((link) => link.documentId),
    specs: specsSchema.parse(row.specs),
    availability: {
      yearRound: row.yearRound,
      months: row.availabilityMonths.length > 0 ? row.availabilityMonths : undefined,
      note: parseOptionalLocalized(row.availabilityNote),
    },
  };
}

const json = (value: unknown) => value as Prisma.InputJsonValue;
const jsonOrNull = (value: unknown) => (value ? json(value) : Prisma.DbNull);

export function toProductColumns(input: ProductInput) {
  return {
    slug: input.slug,
    status: toDbEnum(input.status) as DbProductStatus,
    sortOrder: input.sortOrder,
    name: json(input.name),
    summary: json(input.summary),
    originRegions: input.origin.regions,
    originNote: jsonOrNull(input.origin.note),
    moqValue: input.moq.value,
    moqUnit: input.moq.unit,
    moqNote: jsonOrNull(input.moq.note),
    storage: toDbEnum(input.shipping.storage) as DbStorageType,
    temperatureC: input.shipping.temperatureC ?? null,
    shippingOptions: input.shipping.options.map((o) => toDbEnum(o) as DbShippingOption),
    yearRound: input.availability.yearRound,
    availabilityMonths: input.availability.months ?? [],
    availabilityNote: jsonOrNull(input.availability.note),
    specs: json(input.specs),
    category: { connect: { id: input.categoryId } },
  };
}

export function toProductChildren(input: ProductInput) {
  return {
    images: input.images.map((img, index) => ({
      url: img.url,
      alt: json(img.alt),
      sortOrder: index,
    })),
    certifications: input.certifications.map((certificationId) => ({ certificationId })),
    documents: input.documents.map((documentId) => ({ documentId })),
  };
}

export function toProductCreateData(input: ProductInput): Prisma.ProductCreateInput {
  const children = toProductChildren(input);
  return {
    ...toProductColumns(input),
    images: { create: children.images },
    certifications: { create: children.certifications },
    documents: { create: children.documents },
  };
}

export function toProductUpdateData(input: ProductInput): Prisma.ProductUpdateInput {
  const children = toProductChildren(input);
  return {
    ...toProductColumns(input),
    images: { deleteMany: {}, create: children.images },
    certifications: { deleteMany: {}, create: children.certifications },
    documents: { deleteMany: {}, create: children.documents },
  };
}
