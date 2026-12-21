import { getLocale, getTranslations } from "next-intl/server";
import { Anchor, BadgeCheck, Leaf, ShieldCheck, Sprout, Stethoscope, LucideIcon } from "lucide-react";
import { Locale } from "@/i18n/routing";
import { pick } from "@/lib/localized";
import { BlurFade } from "@/components/ui/blur-fade";
import { TextAnimate } from "@/components/ui/text-animate";
import { complianceIcons, ComplianceIconKey } from "./icons";
import { listFeaturedCompliance } from "./server/service";
import { ComplianceItem } from "./types";

const icons = {
  shield: { Icon: ShieldCheck, className: "text-leaf" },
  leaf: { Icon: Leaf, className: "text-leaf" },
  sprout: { Icon: Sprout, className: "text-leaf" },
  health: { Icon: Stethoscope, className: "text-sea" },
  anchor: { Icon: Anchor, className: "text-fg" },
  badge: { Icon: BadgeCheck, className: "text-crane-deep" },
} satisfies Record<ComplianceIconKey, { Icon: LucideIcon; className: string }>;

const isIconKey = (key: string): key is ComplianceIconKey => (complianceIcons as readonly string[]).includes(key);

function Group({ title, items, locale }: { title: string; items: ComplianceItem[]; locale: Locale }) {
  if (items.length === 0) return null;

  return (
    <div>
      <h3 className="font-heading border-b-2 border-fg pb-3 text-2xl text-fg">{title}</h3>
      <ul>
        {items.map((item, i) => {
          const icon = item.icon && isIconKey(item.icon) ? icons[item.icon] : undefined;
          return (
            <BlurFade key={i} delay={0.3 + i * 0.05} inView>
              <li className="flex gap-4 border-b border-line py-4">
                {icon ? <icon.Icon className={`mt-0.5 size-6 shrink-0 ${icon.className}`} aria-hidden /> : <span className="size-6 shrink-0" aria-hidden />}
                <div>
                  <h4 className="font-semibold text-fg">{pick(item.name, locale)}</h4>
                  {item.description && <p className="mt-0.5 text-sm/relaxed text-fg-soft">{pick(item.description, locale)}</p>}
                </div>
              </li>
            </BlurFade>
          );
        })}
      </ul>
    </div>
  );
}

export async function Certifications() {
  const t = await getTranslations("Certifications");
  const locale = (await getLocale()) as Locale;
  const { certifications, documents } = await listFeaturedCompliance();

  return (
    <section id="certifications" aria-labelledby="certifications-title" className="bg-page py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <h2 id="certifications-title" className="font-display text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] text-fg lg:col-span-7">
            {t("title")}
          </h2>
          <TextAnimate animation="slideLeft" className="max-w-[48ch] text-lg/relaxed text-fg-soft lg:col-span-5">
            {t("subtitle")}
          </TextAnimate>
        </header>

        <div className="mt-14 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <Group title={t("groups.certifications")} items={certifications} locale={locale} />
          <Group title={t("groups.documents")} items={documents} locale={locale} />
        </div>
      </div>
    </section>
  );
}
