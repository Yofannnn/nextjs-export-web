"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

const STOPS = ["origin", "road", "port"] as const;
const START = 0.35;
const LEG = 0.6;
const EASE = [0.65, 0, 0.35, 1] as const;

function Node({ hollow = false, delay, still }: { hollow?: boolean; delay: number; still: boolean }) {
  return (
    <motion.span
      aria-hidden
      initial={still ? false : { opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay, ease: "easeOut" }}
      className={`absolute left-0 top-1 block h-2.75 w-4.5 rounded-xs lg:top-0 ${hollow ? "border-2 border-crane" : "bg-crane"}`}
      style={hollow ? undefined : { backgroundImage: "repeating-linear-gradient(90deg, rgb(7 29 32 / 0.28) 0 1px, transparent 1px 4px)" }}
    />
  );
}

function Leg({ index, dashed, still }: { index: number; dashed: boolean; still: boolean }) {
  const delay = START + index * LEG;
  const transition = { duration: LEG, delay, ease: EASE };

  return (
    <>
      <motion.span
        aria-hidden
        initial={still ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={transition}
        className={`absolute bottom-0 left-2 top-5.5 w-0 origin-top border-l lg:hidden ${dashed ? "border-dashed" : ""} border-ice/50`}
      />
      <motion.span
        aria-hidden
        initial={still ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={transition}
        className={`absolute left-6.5 right-2 top-1.25 hidden h-0 origin-left border-t border-ice/50 lg:block ${dashed ? "border-dashed" : ""}`}
      />
    </>
  );
}

export function HeroRoute() {
  const t = useTranslations("Hero.route");
  const still = useReducedMotion() ?? false;

  return (
    <ol aria-label={t("label")} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr_9rem]">
      {STOPS.map((key, i) => {
        const delay = i === 0 ? START : START + i * LEG;
        return (
          <li key={key} className="relative pb-10 pl-10 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-10">
            <Node delay={delay} still={still} />
            <Leg index={i} dashed={key === "port"} still={still} />
            <motion.div initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: delay + 0.1, ease: "easeOut" }}>
              <p className="font-semibold text-reefer">{t(`${key}.place`)}</p>
              <p className="font-display mt-2 text-3xl text-crane">{t(`${key}.figure`)}</p>
              <p className="mt-2 max-w-[32ch] text-sm/relaxed text-ice">{t(`${key}.note`)}</p>
            </motion.div>
          </li>
        );
      })}

      <li className="relative pl-10 lg:pl-0 lg:pt-10">
        <Node hollow delay={START + STOPS.length * LEG} still={still} />
        <motion.p initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: START + STOPS.length * LEG + 0.1 }} className="font-semibold text-reefer">
          {t("destination")}
        </motion.p>
      </li>
    </ol>
  );
}
