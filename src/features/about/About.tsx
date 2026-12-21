import Image from "next/image";
import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { siteImages } from "@/config/image";

const features = ["traceability", "quality"] as const;

export function About() {
  const t = useTranslations("About");
  const src = siteImages.about;

  return (
    <section id="about" aria-labelledby="about-title" className="bg-page py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h2 id="about-title" className="font-display text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] text-fg lg:col-span-7">
            {t("title")}
          </h2>
          <p className="max-w-[60ch] text-lg/relaxed text-fg-soft lg:col-span-5">
            {t.rich("description", {
              company: siteConfig.name,
              strong: (chunks) => <strong className="font-semibold text-fg">{chunks}</strong>,
            })}
          </p>
        </div>

        {src && (
          <figure className="mt-14">
            <div className="relative aspect-16/8 overflow-hidden rounded-sm bg-page-alt">
              <Image src={src} alt={t("imageAlt")} fill sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-4 max-w-[60ch] text-sm/relaxed text-fg-soft">{t("quote")}</figcaption>
          </figure>
        )}

        <dl className="mt-14 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {features.map((key) => (
            <div key={key} className="border-t-2 border-fg pt-5">
              <dt className="font-heading text-2xl text-fg">{t(`${key}.title`)}</dt>
              <dd className="mt-2 max-w-[44ch] text-fg-soft">{t(`${key}.text`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
