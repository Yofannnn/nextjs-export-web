"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { BadgeCheck, FileText, FolderTree, Inbox, MapPin, Package } from "lucide-react";

const items = [
  { href: "/admin/products", label: "Products", icon: Package, ready: true },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, ready: true },
  { href: "/admin/origins", label: "Origins", icon: MapPin, ready: true },
  { href: "/admin/certifications", label: "Certifications", icon: BadgeCheck, ready: true },
  { href: "/admin/documents", label: "Export documents", icon: FileText, ready: true },
  { href: "/admin/rfqs", label: "Inquiries", icon: Inbox, ready: true },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="flex gap-1 md:flex-col">
      {items.map(({ href, label, icon: Icon, ready }) => {
        const active = pathname.startsWith(href);
        const base = "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold";

        if (!ready) {
          return (
            <span key={href} className={`${base} cursor-not-allowed text-slate-400`}>
              <Icon className="size-4" aria-hidden />
              {label}
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-400">soon</span>
            </span>
          );
        }
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${base} ${active ? "bg-emerald-50 text-emerald-800" : "text-slate-700 hover:bg-slate-100"}`}>
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
