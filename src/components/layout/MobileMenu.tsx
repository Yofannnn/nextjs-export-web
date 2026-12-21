"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { MouseEvent, useEffect, useRef, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { navItems } from "./nav";
import { RfqLink } from "./RfqLink";

const PANEL_DURATION = 800;
const LINK_IN_START = 450;
const LINK_IN_STAGGER = 120;
const LINK_IN_DURATION = 800;
const LINK_OUT_STAGGER = 80;
const LINK_OUT_DURATION = 500;

export function MobileMenu() {
  const t = useTranslations("Header");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const router = useRouter();
  const scrollTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(scrollTimer.current), []);

  const panelCloseDelay = (navItems.length - 1) * LINK_OUT_STAGGER + LINK_OUT_DURATION / 2;

  const handleLinkClick = (e: MouseEvent, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    close();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => router.push(href), reducedMotion ? 0 : panelCloseDelay + PANEL_DURATION);
  };

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(min-width: 64rem)");
    const onResize = () => desktop.matches && setOpen(false);
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);

    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      desktop.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const bar = "absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-700 motion-reduce:transition-none";

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t("closeMenu") : t("openMenu")}
        onClick={() => {
          clearTimeout(scrollTimer.current);
          setOpen((prev) => !prev);
        }}
        className="grid size-10 cursor-pointer place-items-center rounded-md text-fg transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg lg:hidden"
      >
        <span className="relative block h-4 w-6" aria-hidden>
          <span className={cn(bar, open ? "top-1.75 rotate-45" : "top-0.5")} />
          <span className={cn(bar, open ? "top-1.75 -rotate-45" : "top-3")} />
        </span>
      </button>

      <div
        id="mobile-menu"
        className={cn("absolute inset-x-0 top-full h-[calc(100svh-4rem)] overflow-hidden transition-[visibility] duration-0 lg:hidden", open ? "visible" : "invisible")}
        style={{ transitionDelay: open ? "0ms" : `${panelCloseDelay + PANEL_DURATION}ms` }}
      >
        <div
          className={cn(
            "flex h-full flex-col overflow-y-auto bg-page px-4 pb-14 transition-all ease-in-out motion-reduce:transition-none motion-reduce:delay-0! sm:px-6",
            open ? "translate-y-0" : "-translate-y-full",
          )}
          style={{ transitionDuration: `${PANEL_DURATION}ms`, transitionDelay: open ? "0ms" : `${panelCloseDelay}ms` }}
        >
          <nav aria-label={t("navLabel")}>
            <ul className="divide-y divide-line">
              {navItems.map(({ key, href }, index) => (
                <li
                  key={key}
                  className={cn("transition-all ease-out motion-reduce:transition-none motion-reduce:delay-0!", open ? "translate-x-0 opacity-100" : "translate-x-12 opacity-0")}
                  style={{
                    transitionDuration: `${open ? LINK_IN_DURATION : LINK_OUT_DURATION}ms`,
                    transitionDelay: open ? `${LINK_IN_START + index * LINK_IN_STAGGER}ms` : `${(navItems.length - 1 - index) * LINK_OUT_STAGGER}ms`,
                  }}
                >
                  <Link href={href} onClick={(e) => handleLinkClick(e, href)} className="font-heading block py-4 text-3xl text-fg">
                    {t(`nav.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto flex items-center justify-between gap-3 pt-6 sm:hidden">
            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <AnimatedThemeToggler duration={1000} />
            </div>
            <div onClick={close}>
              <RfqLink />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
