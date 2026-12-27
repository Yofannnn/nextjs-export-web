"use client";

import { FormMessage } from "@/components/shared/admin/kit";
import { ConfirmButton } from "@/components/shared/admin/ConfirmButton";
import { actionBar, buttonDanger, buttonPrimary, buttonSecondary } from "@/components/shared/admin/styles";
import { Link } from "@/i18n/navigation";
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

        {notice && <FormMessage>{notice}</FormMessage>}
        {serverError && <FormMessage error>{serverError}</FormMessage>}

        <div className={actionBar}>
          <button type="submit" className={buttonPrimary} disabled={isSubmitting || deleting}>
            {mode === "create" ? "Create category" : "Save changes"}
          </button>
          <Link href="/admin/categories" className={buttonSecondary}>
            Cancel
          </Link>

          {mode === "edit" && (
            <div className="ml-auto flex items-center gap-3">
              {!canDelete && (
                <p id="category-delete-help" className="max-w-xs text-right text-xs text-fg-soft">
                  Cannot delete: {productCount} {productCount === 1 ? "product uses" : "products use"} it (archived ones count too). Move them to another category first.
                </p>
              )}
              <ConfirmButton
                title="Delete this category?"
                description="This cannot be undone."
                confirmLabel="Delete"
                disabled={!canDelete || deleting || isSubmitting}
                aria-describedby={canDelete ? undefined : "category-delete-help"}
                className={`${buttonSecondary} ${buttonDanger}`}
                onConfirm={onDelete}
              >
                <Trash2 className="size-4" aria-hidden />
                Delete
              </ConfirmButton>
            </div>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
