import { Metadata } from "next";
import { AdminNav } from "@/components/layout/AdminNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
      <aside className="md:w-52 md:shrink-0">
        <p className="mb-3 px-3 text-xs font-extrabold uppercase tracking-widest text-emerald-700">Admin</p>
        <AdminNav />
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
