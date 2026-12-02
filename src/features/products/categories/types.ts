import { Localized } from "@/lib/localized";

export interface CategoryInput {
  id: string;
  name: Localized;
  sortOrder: number;
}

export interface ProductCategoryRecord {
  id: string;
  name: Localized;
  sortOrder: number;
  productCount: number;
  visibleProductCount: number;
}
