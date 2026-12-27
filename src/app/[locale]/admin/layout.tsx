import { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { AdminShell } from "@/components/layout/admin/AdminShell";
import { getCurrentAdmin } from "@/features/auth/server/service";
import { countRfqsByStatus } from "@/features/rfq/server/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) return <>{children}</>;

  const counts = await countRfqsByStatus();

  return (
    <AdminShell brand={siteConfig.name} email={admin.email} newCount={counts.new}>
      {children}
    </AdminShell>
  );
}
