import Image from "next/image";
import { useTranslations } from "next-intl";
import { pick } from "@/lib/localized";
import { Product } from "./types";
import { useProductFormat } from "./useProductFormat";
import { ArrowUpRight, Package, Snowflake } from "lucide-react";

export function ProductCard({ product, categoryName, onViewSpecs }: { product: Product; categoryName: string; onViewSpecs: (product: Product) => void }) {
  const t = useTranslations("Products");
  const f = useProductFormat();

  const cover = product.images[0];
  const src = cover?.url ?? null;
  const StorageIcon = product.shipping.storage === "ambient" ? Package : Snowflake;

  return (
    <article className="relative flex h-full flex-col p-3 rounded-lg hover:bg-muted transition-colors">
      <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-page-alt">
        {src ? (
          <Image src={src} alt={pick(cover.alt, f.locale)} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-fg/25">
            <Package className="size-12" aria-hidden />
          </div>
        )}

        {product.status === "coming-soon" && <span className="absolute left-3 top-3 rounded-sm bg-crane px-2.5 py-1 text-xs font-semibold text-ink">{t("comingSoon")}</span>}

        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-page/90 px-2.5 py-1 text-xs font-medium text-fg backdrop-blur-sm">
          <StorageIcon className="size-3.5" aria-hidden />
          {f.badge(product)}
        </span>
      </div>

      <div className="mt-5 flex flex-1 flex-col">
        <h3 className="font-heading text-2xl text-fg">{f.name(product)}</h3>
        <p className="mt-1 text-sm font-medium text-leaf">{categoryName}</p>
        <p className="mt-3 line-clamp-2 text-[0.95rem]/relaxed text-fg-soft">{f.summary(product)}</p>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 border-t border-line pt-4 text-sm">
          <div>
            <dt className="text-fg-soft">{t("labels.origin")}</dt>
            <dd className="mt-0.5 font-semibold text-fg">{f.origin(product)}</dd>
          </div>
          <div>
            <dt className="text-fg-soft">{t("labels.moq")}</dt>
            <dd className="mt-0.5 font-semibold text-fg">{f.moq(product)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => onViewSpecs(product)}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-fg underline decoration-crane decoration-2 underline-offset-4 after:absolute after:inset-0 after:rounded-sm focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-fg"
        >
          {t("viewSpecs")}
          <ArrowUpRight className="size-4" aria-hidden />
        </button>
      </div>
    </article>
  );
}
