import { getLocale, getTranslations } from "next-intl/server";
import { Locale } from "@/i18n/routing";
import { TextAnimate } from "@/components/ui/text-animate";
import { BlurFade } from "@/components/ui/blur-fade";
import { OriginCard } from "./OriginCard";
import { listOriginHubs } from "./server/service";

export async function Origins() {
  const t = await getTranslations("Origins");
  const locale = (await getLocale()) as Locale;
  const originHubs = await listOriginHubs();

  if (originHubs.length === 0) return null;

  return (
    <section id="origins" aria-labelledby="origins-title" className="bg-page-alt py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <header className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <h2 id="origins-title" className="font-display text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] text-fg">
            {t("title")}
          </h2>
          <TextAnimate animation="blurIn" by="word" className="mt-5 max-w-[40ch] text-lg/relaxed text-fg-soft">
            {t("subtitle")}
          </TextAnimate>
        </header>

        <ul className="lg:col-span-8">
          {originHubs.map((hub, i) => (
            <BlurFade key={i} delay={0.3 + i * 0.05} direction="up" inView>
              <OriginCard key={hub.id} hub={hub} locale={locale} />
            </BlurFade>
          ))}
        </ul>
      </div>
    </section>
  );
}
