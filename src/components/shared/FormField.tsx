import { get, type FieldErrors, type FieldValues } from "react-hook-form";

export const fieldId = (path: string) => `f-${path.replace(/\./g, "-")}`;

export function fieldError<T extends FieldValues>(errors: FieldErrors<T>, path: string): string | undefined {
  const entry = get(errors, path) as { message?: unknown } | undefined;
  return typeof entry?.message === "string" ? entry.message : undefined;
}

export const inputClass = (hasError = false) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 read-only:bg-slate-100 read-only:text-slate-500 ${
    hasError ? "border-red-500" : "border-slate-300 focus:border-emerald-600"
  }`;

export function Field({
  name,
  label,
  required,
  hint,
  error,
  className = "",
  children,
}: {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const id = fieldId(name);
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-xs font-bold uppercase text-slate-700">
        {label}
        {required && (
          <span aria-hidden className="text-emerald-700">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header>
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </header>
      {children}
    </section>
  );
}
