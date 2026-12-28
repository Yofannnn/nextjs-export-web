import { ArrowLeft, Plus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonPrimary } from "./styles";

export function PageHeader({ title, description, action }: { title: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-fg pb-5">
      <div className="min-w-0">
        <h1 className="font-display text-4xl text-fg sm:text-5xl">{title}</h1>
        {description && <p className="mt-2 max-w-[60ch] text-sm text-fg-soft">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function NewLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={buttonPrimary}>
      <Plus className="size-4" aria-hidden />
      {children}
    </Link>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-fg-soft hover:text-fg">
      <ArrowLeft className="size-4" aria-hidden />
      {children}
    </Link>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line-strong p-12 text-center text-sm text-fg-soft">{children}</p>;
}

export function Badge({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`inline-block rounded-sm px-2 py-1 text-xs font-semibold whitespace-nowrap ${tone}`}>{children}</span>;
}

export function DataTable({ columns, children }: { columns: string[]; children: React.ReactNode }) {
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-160 text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-page-alt/60">
        <thead className="border-b border-line text-fg-soft">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 text-xs font-semibold">
                {column || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function FormMessage({ error, children }: { error?: boolean; children: React.ReactNode }) {
  const tone = error ? "border-red-500/50 text-red-700 dark:text-red-300" : "border-leaf/50 text-leaf";
  return (
    <p role={error ? "alert" : "status"} className={`rounded-md border bg-surface p-4 text-sm font-semibold ${tone}`}>
      {children}
    </p>
  );
}
