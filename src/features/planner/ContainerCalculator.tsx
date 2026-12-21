"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ctaPrimary } from "@/components/shared/cta";
import { StorageType } from "@/features/products/types";
import { planContainers } from "./plan";
import { MAX_VOLUME_MT } from "./data";

const SECTORS: StorageType[] = ["frozen", "chilled", "ambient"];
const MAX_GLYPHS = 12;

function Glyphs({ lines }: { lines: { container: string; count: number }[] }) {
  const boxes = lines.flatMap((l) => Array.from({ length: l.count }, (_, i) => ({ id: `${l.container}-${i}`, container: l.container })));
  const shown = boxes.slice(0, MAX_GLYPHS);
  const hidden = boxes.length - shown.length;

  return (
    <div aria-hidden className="flex flex-wrap items-end gap-1.5">
      {shown.map((b) => (
        <motion.span
          key={b.id}
          layout
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`block h-7 rounded-xs ${b.container.endsWith("40ft") ? "w-24" : "w-12"} ${b.container.startsWith("reefer") ? "bg-ice" : "bg-crane"}`}
          style={{ backgroundImage: "repeating-linear-gradient(90deg, rgb(7 29 32 / 0.2) 0 2px, transparent 2px 6px)" }}
        />
      ))}
      {hidden > 0 && <span className="pl-1 text-sm font-semibold text-ice tabular-nums">+{hidden}</span>}
    </div>
  );
}

export function ContainerCalculator() {
  const t = useTranslations("Planner");
  const volumeId = useId();
  const sectorName = useId();

  const [storage, setStorage] = useState<StorageType>("frozen");
  const [volume, setVolume] = useState("18");

  const plan = planContainers(Number(volume.replace(",", ".")), storage);

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-md border border-white/10 bg-ink-deep p-6 sm:p-10 lg:col-span-7">
        <fieldset>
          <legend className="text-sm font-semibold text-ice">{t("sectorLabel")}</legend>
          <div className="mt-3 divide-y divide-white/10 border-y border-white/10">
            {SECTORS.map((s) => (
              <label key={s} className="group relative flex cursor-pointer items-center gap-4 py-3.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-crane">
                <input type="radio" name={sectorName} value={s} checked={storage === s} onChange={() => setStorage(s)} className="peer sr-only" />
                <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-ice/50 peer-checked:border-crane peer-checked:[&>span]:scale-100">
                  <span className="size-2.5 scale-0 rounded-full bg-crane transition-transform motion-reduce:transition-none" />
                </span>
                <span className="text-ice transition-colors peer-checked:text-reefer">{t(`sectors.${s}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor={volumeId} className="text-sm font-semibold text-ice">
            {t("volumeLabel")}
          </label>
          <div className="mt-2 flex items-baseline gap-3 border-b-2 border-white/25 focus-within:border-crane">
            <input
              id={volumeId}
              type="number"
              inputMode="decimal"
              step="any"
              min={1}
              max={MAX_VOLUME_MT}
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              aria-invalid={!plan}
              className="font-display w-full bg-transparent py-1 text-6xl tabular-nums text-reefer outline-none"
            />
            <span className="font-heading text-2xl text-ice">MT</span>
          </div>
        </div>

        <div aria-live="polite" className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            {plan ? (
              <motion.div
                key={`${storage}-${plan.lines.map((l) => `${l.container}${l.count}`).join()}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-sm font-semibold text-ice">{t("resultTitle")}</p>
                <p className="font-heading mt-2 text-3xl text-crane">{plan.lines.map((l) => t("containerLine", { count: l.count, name: t(`containers.${l.container}`) })).join(" + ")}</p>

                <div className="mt-5">
                  <Glyphs lines={plan.lines} />
                </div>

                <dl className="mt-8 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-ice/80">{t("temperatureLabel")}</dt>
                    <dd className="mt-1 font-semibold">{t(`temperature.${storage}`)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ice/80">{t("leadLabel")}</dt>
                    <dd className="mt-1 font-semibold">{t(`lead.${storage}`)}</dd>
                  </div>
                </dl>

                <p className="mt-6 max-w-[60ch] text-sm/relaxed text-ice/70">{t("disclaimer")}</p>
                <a href="#rfq" className={`${ctaPrimary} mt-6`}>
                  {t("cta")}
                </a>
              </motion.div>
            ) : (
              <motion.p key="invalid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="font-semibold text-crane">
                {t("invalid", { max: MAX_VOLUME_MT })}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
