import { redirect } from "next/navigation";
import { ADMIN_HOME } from "@/features/auth/constants";
import { LoginForm } from "@/features/auth/LoginForm";
import { getCurrentAdmin } from "@/features/auth/server/service";
import { sanitizeRedirect } from "@/features/auth/utils";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const target = sanitizeRedirect(typeof next === "string" ? next : undefined);

  if (await getCurrentAdmin()) redirect(target);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <header className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">Admin</p>
          <h1 className="text-2xl font-extrabold text-slate-900">Sign in</h1>
        </header>
        <LoginForm next={target === ADMIN_HOME ? undefined : target} />
      </div>
    </div>
  );
}
