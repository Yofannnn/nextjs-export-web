import { getComplianceNames } from "@/features/compliance/server/service";
import { getProductCategories } from "./categories/server/service";
import { ProductCatalog } from "./ProductCatalog";
import { getProducts } from "./server/service";

export async function Products() {
  const [products, categories, compliance] = await Promise.all([getProducts(), getProductCategories(), getComplianceNames()]);

  return (
    <section id="products" aria-labelledby="products-title" className="bg-page py-24 lg:py-32">
      <ProductCatalog products={products} categories={categories} compliance={compliance} />
    </section>
  );
}
