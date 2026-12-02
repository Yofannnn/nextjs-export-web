import type { Localized } from "@/lib/localized";

export type StorageType = "frozen" | "chilled" | "ambient";

export type ShippingOption = "dry-20ft" | "dry-40ft" | "reefer-20ft" | "reefer-40ft" | "flexibag" | "air-freight";

export type ProductStatus = "active" | "coming-soon" | "draft" | "archived";

export interface ProductImage {
  url: string;
  alt: Localized;
}

export interface SpecItem {
  label: Localized;
  value: Localized;
}

export interface Product {
  id: string;
  slug: string;
  status: ProductStatus;
  sortOrder: number;
  categoryId: string;
  name: Localized;
  summary: Localized;
  images: ProductImage[];
  origin: {
    regions: string[];
    note?: Localized;
  };
  moq: {
    value: number;
    unit: "MT";
    note?: Localized;
  };
  shipping: {
    storage: StorageType;
    temperatureC?: number;
    options: ShippingOption[];
  };
  certifications: string[];
  documents: string[];
  specs: SpecItem[];
  availability: {
    yearRound: boolean;
    months?: number[];
    note?: Localized;
  };
}

export type ProductInput = Omit<Product, "id">;
