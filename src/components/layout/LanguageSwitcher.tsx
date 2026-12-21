"use client";

import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, Locale } from "@/i18n/routing";

const labels: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  id: { short: "ID", name: "Bahasa Indonesia" },
};

export function LanguageSwitcher() {
  const t = useTranslations("Header");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div role="group" aria-label={t("language")} className="flex items-center rounded-md border border-line p-0.5">
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={active}
            aria-label={labels[l].name}
            onClick={() => {
              if (!active) router.replace(pathname, { locale: l, scroll: false });
            }}
            className={cn("cursor-pointer rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg", {
              "bg-fg text-page": active,
              "text-fg-soft hover:text-fg": !active,
            })}
          >
            {labels[l].short}
          </button>
        );
      })}
    </div>
  );
}
