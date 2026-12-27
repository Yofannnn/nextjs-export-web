import { get, type FieldErrors, type FieldValues } from "react-hook-form";

export const fieldId = (path: string) => `f-${path.replace(/\./g, "-")}`;

export function fieldError<T extends FieldValues>(errors: FieldErrors<T>, path: string): string | undefined {
  const entry = get(errors, path) as { message?: unknown } | undefined;
  return typeof entry?.message === "string" ? entry.message : undefined;
}

export const inputClass = (hasError = false) =>
  `w-full rounded-md border bg-field px-3 py-2 text-sm text-fg placeholder:text-fg-soft/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf/40 [&[readonly]]:bg-page-alt [&[readonly]]:text-fg-soft ${
    hasError ? "border-red-500" : "border-line-strong focus:border-leaf"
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
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-fg">
        {label}
        {required && (
          <span aria-hidden className="text-leaf">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-fg-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-red-600 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-lg border border-line bg-surface p-5 sm:p-6">
      <header>
        <h2 className="font-heading text-2xl text-fg">{title}</h2>
        {description && <p className="mt-1 text-sm text-fg-soft">{description}</p>}
      </header>
      {children}
    </section>
  );
}
