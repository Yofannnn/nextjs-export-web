"use client";

import { motion, MotionConfig } from "motion/react";
import { Link, usePathname } from "@/i18n/navigation";
import { BadgeCheck, ExternalLink, FileText, FolderTree, Inbox, LogOut, MapPin, Package, Anchor } from "lucide-react";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Sidebar, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";
import { logoutAction } from "@/features/auth/server/actions";

const groups = [
  { label: "Sales", items: [{ href: "/admin/rfqs", label: "Inquiries", icon: Inbox }] },
  {
    label: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/origins", label: "Origins", icon: MapPin },
    ],
  },
  {
    label: "Compliance",
    items: [
      { href: "/admin/certifications", label: "Certifications", icon: BadgeCheck },
      { href: "/admin/documents", label: "Export documents", icon: FileText },
    ],
  },
] as const;

const itemClass =
  "relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:text-reefer focus-visible:outline-2 focus-visible:outline-crane";
const textClass = "flex-1 text-left transition-opacity group-data-collapsed:opacity-0";

function Nav({ newCount }: { newCount: number }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <nav aria-label="Admin" className="flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-3 py-4">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-2.5 text-xs font-semibold whitespace-nowrap text-ice/50 transition-opacity group-data-collapsed:opacity-0">{group.label}</p>
          <ul className="space-y-0.5">
            {group.items.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              const badge = href === "/admin/rfqs" && newCount > 0 ? newCount : null;
              return (
                <li key={href}>
                  <Link href={href} title={label} aria-current={active ? "page" : undefined} onClick={() => setOpenMobile(false)} className={`${itemClass} ${active ? "text-reefer" : "text-ice/75"}`}>
                    {active && (
                      <motion.span layoutId="admin-nav-active" className="absolute inset-0 rounded-md bg-white/10" transition={{ type: "spring", stiffness: 420, damping: 36 }}>
                        <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-crane" />
                      </motion.span>
                    )}
                    <Icon className={`relative size-4 shrink-0 ${active ? "text-crane" : ""}`} aria-hidden />
                    <span className={`relative ${textClass}`}>{label}</span>
                    {badge && (
                      <span className="relative rounded-sm bg-crane px-1.5 text-xs font-bold text-ink tabular-nums group-data-collapsed:hidden">
                        {badge}
                        <span className="sr-only"> new</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({ brand, email, newCount, children }: { brand: string; email: string; newCount: number; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <SidebarProvider className="bg-page text-fg">
        <Sidebar label="Admin menu">
          <div className="flex h-16 shrink-0 items-center gap-3 border-b border-ice/10 px-5">
            <Anchor className="size-5 shrink-0 text-crane" aria-hidden />
            <span className={`font-heading truncate text-lg text-reefer ${textClass}`}>{brand}</span>
          </div>

          <Nav newCount={newCount} />

          <div className="space-y-0.5 border-t border-ice/10 p-3">
            <Link href="/" title="View website" className={`${itemClass} text-ice/75`}>
              <ExternalLink className="size-4 shrink-0" aria-hidden />
              <span className={textClass}>View website</span>
            </Link>
            <form action={logoutAction}>
              <button type="submit" title="Sign out" className={`${itemClass} text-ice/75`}>
                <LogOut className="size-4 shrink-0" aria-hidden />
                <span className={textClass}>Sign out</span>
              </button>
            </form>
          </div>
        </Sidebar>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-page/95 px-4 backdrop-blur-md sm:px-8">
            <SidebarTrigger />
            <p className="min-w-0 flex-1 truncate text-right text-sm text-fg-soft">{email}</p>
            <AnimatedThemeToggler duration={1000} />
          </header>

          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8"
          >
            {children}
          </motion.main>
        </div>
      </SidebarProvider>
      <Toaster />
    </MotionConfig>
  );
}
