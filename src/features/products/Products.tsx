import { getComplianceNames } from "@/features/compliance/server/service";
import { getProductCategories } from "./categories/server/service";
import { ProductCatalog } from "./ProductCatalog";
import { getProducts } from "./server/service";

export async function Products() {
  const [products, categories, compliance] = await Promise.all([getProducts(), getProductCategories(), getComplianceNames()]);

  return (
    <section id="products" aria-labelledby="products-title" className="bg-white py-20">
      <ProductCatalog products={products} categories={categories} compliance={compliance} />
    </section>
  );
}
