import { fieldId } from "@/components/shared/FormField";

export const rfqInput = (hasError = false) =>
  `w-full rounded-md border bg-field px-3.5 text-base text-fg placeholder:text-fg-soft/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-crane ${
    hasError ? "border-red-600 dark:border-red-400" : "border-line-strong focus:border-fg"
  }`;

export function RfqField({
  name,
  label,
  required,
  optional,
  error,
  className = "",
  children,
}: {
  name: string;
  label: string;
  required?: boolean;
  optional?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const id = fieldId(name);

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-semibold text-fg">
        <span>
          {label}
          {required && (
            <span aria-hidden className="ml-0.5 text-crane-deep">
              *
            </span>
          )}
        </span>
        {optional && <span className="text-xs font-normal text-fg-soft">{optional}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
