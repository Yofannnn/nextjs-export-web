"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useWatch, FieldPath } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Field, Section, fieldError, fieldId, inputClass } from "@/components/shared/FormField";
import { LocalizedField } from "@/components/shared/LocalizedField";
import { goToSignIn } from "@/features/auth/utils";
import { slugify } from "@/lib/slug";
import { categoryFormSchema, CategoryFormType } from "./schema";
import { createCategoryAction, deleteCategoryAction, updateCategoryAction } from "./server/actions";

const buttonBase =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50";
const buttonPrimary = `${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700`;
const buttonSecondary = `${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;

export function CategoryForm({ mode, defaultValues, productCount = 0 }: { mode: "create" | "edit"; defaultValues: CategoryFormType; productCount?: number }) {
  const router = useRouter();
  const methods = useForm<CategoryFormType>({
    resolver: zodResolver(categoryFormSchema),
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

  const onSubmit = async (values: CategoryFormType) => {
    setNotice(null);
    setServerError(null);

    const result = mode === "edit" ? await updateCategoryAction(defaultValues.id, values) : await createCategoryAction(values);

    if (result.ok) {
      if (mode === "create") router.push("/admin/categories");
      else setNotice("Saved.");
      router.refresh();
      return;
    }

    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }

    Object.entries(result.fieldErrors ?? {}).forEach(([path, message], index) => setError(path as FieldPath<CategoryFormType>, { type: "server", message }, { shouldFocus: index === 0 }));
    setServerError(result.message);
  };

  const onDelete = async () => {
    if (!window.confirm("Delete this category? This cannot be undone.")) return;
    setNotice(null);
    setServerError(null);
    setDeleting(true);
    const result = await deleteCategoryAction(defaultValues.id);
    setDeleting(false);

    if (result.ok) {
      router.push("/admin/categories");
      router.refresh();
      return;
    }

    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }
    setServerError(result.message);
  };

  const control = (name: "id" | "sortOrder") => ({
    id: fieldId(name),
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
    className: inputClass(!!errors[name]),
  });

  const canDelete = productCount === 0;

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Section title="Category" description="Groups products in the filter buttons on the website.">
          <LocalizedField name="name" label="Name" required />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              name="id"
              label="Code"
              required
              error={fieldError(errors, "id")}
              hint={
                mode === "create" ? "Built from the English name. Products are linked through it, so it cannot be changed after saving." : "Locked: every product in this category points at this code."
              }
            >
              <input {...register("id")} {...control("id")} type="text" readOnly={mode === "edit"} />
            </Field>

            <Field name="sortOrder" label="Sort order" error={fieldError(errors, "sortOrder")} hint="Smaller numbers come first in the website filter.">
              <input {...register("sortOrder")} {...control("sortOrder")} type="text" inputMode="numeric" />
            </Field>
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
            {mode === "create" ? "Create category" : "Save changes"}
          </button>
          <Link href="/admin/categories" className={buttonSecondary}>
            Cancel
          </Link>

          {mode === "edit" && (
            <div className="ml-auto flex items-center gap-3">
              {!canDelete && (
                <p id="category-delete-help" className="max-w-xs text-right text-xs text-slate-500">
                  Cannot delete: {productCount} {productCount === 1 ? "product uses" : "products use"} it (archived ones count too). Move them to another category first.
                </p>
              )}
              <button
                type="button"
                disabled={!canDelete || deleting || isSubmitting}
                aria-describedby={canDelete ? undefined : "category-delete-help"}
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
