"use client";

import { cn } from "cn";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { Link } from "@/i18n/navigation";
import { navItems } from "./nav";

const idOf = (href: string) => href.replace("/#", "");
const WATCHED = [...navItems.map((i) => idOf(i.href)), "rfq"];

export function NavLinks({ className = "" }: { className?: string }) {
  const t = useTranslations("Header");
  const underline = useId();
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = WATCHED.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);

    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let current = "";
      for (const el of sections) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav aria-label={t("navLabel")} className={className}>
      <ul className="flex items-center gap-7">
        {navItems.map(({ key, href }) => {
          const isActive = active === idOf(href);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={isActive ? "location" : undefined}
                className={cn("relative block py-5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-fg", {
                  "text-fg": isActive,
                  "text-fg-soft hover:text-fg": !isActive,
                })}
              >
                {t(`nav.${key}`)}
                {isActive && <motion.span layoutId={`${underline}-nav`} className="absolute inset-x-0 bottom-0 h-0.5 bg-fg" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
