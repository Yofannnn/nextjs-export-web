"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { useTranslations } from "next-intl";

type Option = { id: string; label: string };

export function CategoryFilter({ options, active, onChange }: { options: Option[]; active: string; onChange: (id: string) => void }) {
  const t = useTranslations("Products");
  const group = useId();
  const all: Option[] = [{ id: "all", label: t("filterAll") }, ...options];

  return (
    <div role="group" aria-label={t("filterLabel")} className="-mb-px flex gap-7 overflow-x-auto">
      {all.map(({ id, label }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(id)}
            className={`relative cursor-pointer whitespace-nowrap py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg ${
              isActive ? "text-fg" : "text-fg-soft hover:text-fg"
            }`}
          >
            {label}
            {isActive && <motion.span layoutId={`${group}-underline`} className="absolute inset-x-0 bottom-0 h-0.5 bg-fg" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
          </button>
        );
      })}
    </div>
  );
}
