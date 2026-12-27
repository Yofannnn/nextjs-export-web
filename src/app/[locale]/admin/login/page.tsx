import { redirect } from "next/navigation";
import { Anchor } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ADMIN_HOME } from "@/features/auth/constants";
import { LoginForm } from "@/features/auth/LoginForm";
import { getCurrentAdmin } from "@/features/auth/server/service";
import { sanitizeRedirect } from "@/features/auth/utils";
import { BlurFade } from "@/components/ui/blur-fade";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const target = sanitizeRedirect(typeof next === "string" ? next : undefined);

  if (await getCurrentAdmin()) redirect(target);

  return (
    <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-ink px-4 py-12">
      <div aria-hidden className="corrugated absolute inset-0 -z-10" />
      <BlurFade className="w-full max-w-sm">
        <p className="mb-6 flex items-center justify-center gap-3 text-reefer">
          <Anchor className="size-5 text-crane" aria-hidden />
          <span className="font-heading text-xl">{siteConfig.name}</span>
        </p>
        <div className="space-y-6 rounded-lg bg-surface p-8 text-fg">
          <header>
            <h1 className="font-display text-4xl">Sign in</h1>
            <p className="mt-2 text-sm text-fg-soft">Admin access only.</p>
          </header>
          <LoginForm next={target === ADMIN_HOME ? undefined : target} />
        </div>
      </BlurFade>
    </main>
  );
}
