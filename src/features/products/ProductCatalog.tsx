"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Locale } from "@/i18n/routing";
import { pick, Localized } from "@/lib/localized";
import { BlurFade } from "@/components/ui/blur-fade";
import { ComplianceNames } from "@/features/compliance/types";
import { CategoryFilter } from "./CategoryFilter";
import { ProductCard } from "./ProductCard";
import { ProductDialog } from "./ProductDialog";
import { Product } from "./types";

type CategoryOption = { id: string; name: Localized };

export function ProductCatalog({ products, categories, compliance }: { products: Product[]; categories: readonly CategoryOption[]; compliance: ComplianceNames }) {
  const t = useTranslations("Products");
  const locale = useLocale() as Locale;

  const [activeCategory, setActiveCategory] = useState("all");
  const [selected, setSelected] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const filterOptions = categories.filter((c) => products.some((p) => p.categoryId === c.id)).map((c) => ({ id: c.id, label: pick(c.name, locale) }));

  const categoryName = (id: string) => filterOptions.find((c) => c.id === id)?.label ?? "";

  const visible = activeCategory === "all" ? products : products.filter((p) => p.categoryId === activeCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <h2 id="products-title" className="font-display text-[clamp(2.25rem,4.6vw,3.75rem)] text-fg">
        {t("title")}
      </h2>

      <div className="mt-10 border-b border-line">
        <CategoryFilter options={filterOptions} active={activeCategory} onChange={setActiveCategory} />
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-fg-soft">{t("empty")}</p>
      ) : (
        <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((product, i) => (
            <BlurFade key={i} delay={0.3 + i * 0.05} inView>
              <ProductCard
                product={product}
                categoryName={categoryName(product.categoryId)}
                onViewSpecs={(p) => {
                  setSelected(p);
                  setDialogOpen(true);
                }}
              />
            </BlurFade>
          ))}
        </ul>
      )}

      <ProductDialog
        product={selected}
        categoryName={selected ? categoryName(selected.categoryId) : ""}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        certificationNames={compliance.certifications}
        documentNames={compliance.documents}
      />
    </div>
  );
}
