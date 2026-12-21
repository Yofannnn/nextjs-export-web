import { useTranslations } from "next-intl";
import { heroStatValues } from "@/config/stats";
import { BlurFade } from "@/components/ui/blur-fade";

const keys = ["countries", "volume", "compliance"] as const;

export function HeroStats() {
  const t = useTranslations("Hero.stats");

  const visible = keys.filter((key) => heroStatValues[key]);
  if (visible.length === 0) return null;

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-4">
      {visible.map((key, i) => (
        <BlurFade key={i} delay={0.3 + i * 0.05} inView>
          <div key={key} className="flex flex-col">
            <dd className="font-heading order-1 text-3xl text-reefer tabular-nums">{heroStatValues[key]}</dd>
            <dt className="order-2 text-sm text-ice/80">{t(key)}</dt>
          </div>
        </BlurFade>
      ))}
    </dl>
  );
}
