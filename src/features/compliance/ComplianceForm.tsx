"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm, useWatch, FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { Field, Section, fieldError, fieldId, inputClass } from "@/components/shared/FormField";
import { LocalizedField } from "@/components/shared/LocalizedField";
import { slugify } from "@/lib/slug";
import { goToSignIn } from "../auth/utils";
import { COMPLIANCE_ICON_LABELS, complianceIcons } from "./icons";
import { complianceFormSchema, ComplianceFormType } from "./schema";
import { createComplianceAction, deleteComplianceAction, updateComplianceAction } from "./server/actions";
import { ComplianceKind } from "./types";
import { KINDS } from "./kinds";

const buttonBase =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50";
const buttonPrimary = `${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700`;
const buttonSecondary = `${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;

export function ComplianceForm({ kind, mode, defaultValues, productCount = 0 }: { kind: ComplianceKind; mode: "create" | "edit"; defaultValues: ComplianceFormType; productCount?: number }) {
  const info = KINDS[kind];
  const router = useRouter();
  const methods = useForm<ComplianceFormType>({
    resolver: zodResolver(complianceFormSchema),
    defaultValues,
  });
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, dirtyFields, isSubmitting },
  } = methods;

  const [notice, setNotice] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const nameEn = useWatch({ control: methods.control, name: "name.en" });
  const codeEdited = !!dirtyFields.id;

  useEffect(() => {
    if (mode === "create" && !codeEdited) setValue("id", slugify(nameEn ?? "", 40));
  }, [mode, codeEdited, nameEn, setValue]);

  const onSubmit = async (values: ComplianceFormType) => {
    setNotice(null);
    setServerError(null);

    const result = mode === "edit" ? await updateComplianceAction(kind, defaultValues.id, values) : await createComplianceAction(kind, values);

    if (result.ok) {
      if (mode === "create") router.push(info.basePath);
      else setNotice("Saved.");
      router.refresh();
      return;
    }

    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }

    Object.entries(result.fieldErrors ?? {}).forEach(([path, message], index) => setError(path as FieldPath<ComplianceFormType>, { type: "server", message }, { shouldFocus: index === 0 }));
    setServerError(result.message);
  };

  const onDelete = async () => {
    if (!window.confirm(`Delete this ${info.singular}? This cannot be undone.`)) return;
    setNotice(null);
    setServerError(null);
    setDeleting(true);
    const result = await deleteComplianceAction(kind, defaultValues.id);
    setDeleting(false);

    if (result.ok) {
      router.push(info.basePath);
      router.refresh();
      return;
    }
    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }
    setServerError(result.message);
  };

  const control = (name: "id" | "sortOrder" | "icon") => ({
    id: fieldId(name),
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
    className: inputClass(!!errors[name]),
  });

  const canDelete = productCount === 0;

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Section title={`Details`} description={info.intro}>
          <LocalizedField name="name" label="Name" required />
          <LocalizedField name="description" label="Description" hint="Optional. One short line shown under the name on the website." />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              name="id"
              label="Code"
              required
              error={fieldError(errors, "id")}
              hint={mode === "create" ? "Built from the English name. Products are linked through it, so it cannot be changed after saving." : "Locked: products are linked through this code."}
            >
              <input {...register("id")} {...control("id")} type="text" readOnly={mode === "edit"} />
            </Field>

            <Field name="sortOrder" label="Sort order" error={fieldError(errors, "sortOrder")} hint="Smaller numbers come first.">
              <input {...register("sortOrder")} {...control("sortOrder")} type="text" inputMode="numeric" />
            </Field>

            <Field name="icon" label="Icon" error={fieldError(errors, "icon")} hint="Shown on the landing page.">
              <select {...register("icon")} {...control("icon")}>
                <option value="">No icon</option>
                {complianceIcons.map((key) => (
                  <option key={key} value={key}>
                    {COMPLIANCE_ICON_LABELS[key]}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex flex-col justify-end">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                <input type="checkbox" {...register("featured")} className="size-4 accent-emerald-600" />
                Show on the landing page
              </label>
              <p className="mt-1 text-xs text-slate-500">Items that are not shown there still appear on the products that have them ticked.</p>
            </div>
          </div>
        </Section>

        {notice && (
          <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
            {notice}
          </div>
        )}
        {serverError && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-800">
            {serverError}
          </div>
        )}

        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
          <button type="submit" className={buttonPrimary} disabled={isSubmitting || deleting}>
            {mode === "create" ? `Create ${info.singular}` : "Save changes"}
          </button>
          <Link href={info.basePath} className={buttonSecondary}>
            Cancel
          </Link>

          {mode === "edit" && (
            <div className="ml-auto flex items-center gap-3">
              {!canDelete && (
                <p id="compliance-delete-help" className="max-w-xs text-right text-xs text-slate-500">
                  Cannot delete: {productCount} {productCount === 1 ? "product has" : "products have"} it ticked. Untick it in those products first.
                </p>
              )}
              <button
                type="button"
                disabled={!canDelete || deleting || isSubmitting}
                aria-describedby={canDelete ? undefined : "compliance-delete-help"}
                className={`${buttonSecondary} text-red-700`}
                onClick={onDelete}
              >
                <Trash2 className="size-4" aria-hidden />
                Delete
              </button>
            </div>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
