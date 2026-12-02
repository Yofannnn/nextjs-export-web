"use client";

import { useFormContext, type FieldValues } from "react-hook-form";
import { routing } from "@/i18n/routing";
import { fieldError, fieldId, inputClass } from "./FormField";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  id: "Bahasa Indonesia",
};

export function LocalizedField({
  name,
  label,
  required,
  multiline,
  rows = 3,
  hint,
  placeholder,
}: {
  name: string;
  label: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  placeholder?: string;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext<FieldValues>();

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold uppercase text-slate-700">
        {label}
        {required && (
          <span aria-hidden className="text-emerald-700">
            *
          </span>
        )}
      </legend>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {routing.locales.map((locale) => {
          const path = `${name}.${locale}`;
          const id = fieldId(path);
          const error = fieldError(errors, path);
          const common = {
            id,
            "aria-invalid": !!error,
            "aria-describedby": error ? `${id}-error` : undefined,
            className: inputClass(!!error),
            placeholder,
          };
          const isPrimary = locale === "en";

          return (
            <div key={locale}>
              <label htmlFor={id} className="mb-1 block text-[11px] font-semibold text-slate-500">
                {LANGUAGE_NAMES[locale] ?? locale}
                {required && (isPrimary ? " (required)" : " (optional, English is shown when empty)")}
              </label>
              {multiline ? <textarea {...register(path)} {...common} rows={rows} /> : <input {...register(path)} {...common} type="text" />}
              {error && (
                <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-red-600">
                  {error}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
