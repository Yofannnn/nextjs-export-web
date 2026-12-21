import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ctaOnDark, ctaPrimary } from "@/components/shared/cta";
import { HeroRoute } from "./HeroRoute";
import { HeroStats } from "./HeroStats";
import { TextAnimate } from "@/components/ui/text-animate";
import { BlurFade } from "@/components/ui/blur-fade";

export function Hero() {
  const t = useTranslations("Hero");

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink text-reefer min-h-svh">
      <div aria-hidden className="corrugated absolute inset-0 -z-10" />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8 lg:pb-24 lg:pt-28">
        <h1 id="hero-title" className="font-display text-balance text-[clamp(3.25rem,9.6vw,8.5rem)] leading-[0.92]">
          {t("title")}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <TextAnimate animation="blurIn" as="p" className="max-w-[52ch] text-lg/relaxed text-ice">
              {t("description")}
            </TextAnimate>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <BlurFade delay={0.3} inView>
                <Link href="#rfq" className={ctaPrimary}>
                  {t("ctaQuote")}
                </Link>
              </BlurFade>
              <BlurFade delay={0.5} inView>
                <Link href="#products" className={ctaOnDark}>
                  {t("ctaExplore")}
                </Link>
              </BlurFade>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <HeroStats />
          </div>
        </div>

        <div className="mt-16 lg:mt-24">
          <HeroRoute />
        </div>
      </div>
    </section>
  );
}
