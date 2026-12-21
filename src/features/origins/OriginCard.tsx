import { Locale } from "@/i18n/routing";
import { pick } from "@/lib/localized";
import { Coffee, Fish, Waves } from "lucide-react";
import { OriginIconKey, OriginToneKey } from "./constants";
import { OriginHub } from "./types";

const tones = {
  emerald: { text: "text-leaf", dot: "bg-leaf" },
  blue: { text: "text-sea", dot: "bg-sea" },
  gold: { text: "text-crane-deep", dot: "bg-crane" },
} satisfies Record<OriginToneKey, { text: string; dot: string }>;

const icons = { coffee: Coffee, waves: Waves, fish: Fish } satisfies Record<OriginIconKey, unknown>;

export function OriginCard({ hub, locale }: { hub: OriginHub; locale: Locale }) {
  const tone = tones[hub.tone];
  const Icon = icons[hub.icon];

  return (
    <li className="grid gap-x-6 gap-y-3 border-t border-line py-8 first:border-t-0 first:pt-0 sm:grid-cols-[2rem_1fr_auto]">
      <Icon className="size-7 text-fg" aria-hidden />

      <div>
        <h3 className="font-heading text-3xl text-fg">{pick(hub.name, locale)}</h3>
        <p className={`mt-1 text-sm font-semibold ${tone.text}`}>{pick(hub.area, locale)}</p>

        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-fg-soft">
          {hub.items.map((item, index) => (
            <li key={`${index}-${item.en}`} className="flex items-center gap-2">
              <span aria-hidden className={`size-1.5 shrink-0 ${tone.dot}`} />
              {pick(item, locale)}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-fg-soft sm:text-right">{pick(hub.zone, locale)}</p>
    </li>
  );
}
