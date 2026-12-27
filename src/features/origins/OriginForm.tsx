"use client";

import { FormMessage } from "@/components/shared/admin/kit";
import { ConfirmButton } from "@/components/shared/admin/ConfirmButton";
import { actionBar, buttonDanger, buttonPrimary, buttonSecondary } from "@/components/shared/admin/styles";
import { Link } from "@/i18n/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useFieldArray, useForm, useWatch, FieldPath } from "react-hook-form";
import { Plus, Trash2, X } from "lucide-react";
import { Field, Section, fieldError, fieldId, inputClass } from "@/components/shared/FormField";
import { LocalizedField } from "@/components/shared/LocalizedField";
import { goToSignIn } from "@/features/auth/utils";
import { slugify } from "@/lib/slug";
import { MAX_ORIGIN_ITEMS, ORIGIN_ICON_LABELS, ORIGIN_TONE_LABELS, originIcons, originTones } from "./constants";
import { originFormSchema, OriginFormType } from "./schema";
import { createOriginAction, deleteOriginAction, updateOriginAction } from "./server/actions";

export function OriginForm({ mode, defaultValues }: { mode: "create" | "edit"; defaultValues: OriginFormType }) {
  const router = useRouter();
  const methods = useForm<OriginFormType>({
    resolver: zodResolver(originFormSchema),
    defaultValues,
  });

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, dirtyFields, isSubmitting },
  } = methods;

  const items = useFieldArray({ control, name: "items" });

  const [notice, setNotice] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const nameEn = useWatch({ control, name: "name.en" });
  const codeEdited = !!dirtyFields.id;

  useEffect(() => {
    if (mode === "create" && !codeEdited) setValue("id", slugify(nameEn ?? "", 60));
  }, [mode, codeEdited, nameEn, setValue]);

  const onSubmit = async (values: OriginFormType) => {
    setNotice(null);
    setServerError(null);

    const result = mode === "edit" ? await updateOriginAction(defaultValues.id, values) : await createOriginAction(values);

    if (result.ok) {
      if (mode === "create") router.push("/admin/origins");
      else setNotice("Saved.");
      router.refresh();
      return;
    }

    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }

    Object.entries(result.fieldErrors ?? {}).forEach(([path, message], index) => setError(path as FieldPath<OriginFormType>, { type: "server", message }, { shouldFocus: index === 0 }));
    setServerError(result.message);
  };

  const onDelete = async () => {
    setNotice(null);
    setServerError(null);
    setDeleting(true);
    const result = await deleteOriginAction(defaultValues.id);
    setDeleting(false);

    if (result.ok) {
      router.push("/admin/origins");
      router.refresh();
      return;
    }

    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }
    setServerError(result.message);
  };

  const control_ = (name: "id" | "sortOrder" | "icon" | "tone") => ({
    id: fieldId(name),
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
    className: inputClass(!!errors[name]),
  });

  const itemsError = errors.items?.root?.message ?? errors.items?.message;
  const atMaxItems = items.fields.length >= MAX_ORIGIN_ITEMS;

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Section title="Origin hub" description="One card in the “Southern East Java Supply Corridor” section and one line in the website footer.">
          <LocalizedField name="name" label="Hub name" required hint="For example: Malang & Lumajang." />
          <LocalizedField name="area" label="Area" required hint="Sub-areas or landmarks, shown under the name." />
          <LocalizedField name="zone" label="Zone label" required hint="The small tag on the top right of the card, for example: Highland Zone." />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              name="id"
              label="Code"
              required
              error={fieldError(errors, "id")}
              hint={mode === "create" ? "Built from the English hub name. It cannot be changed after saving." : "Locked after saving."}
            >
              <input {...register("id")} {...control_("id")} type="text" readOnly={mode === "edit"} />
            </Field>

            <Field name="sortOrder" label="Sort order" error={fieldError(errors, "sortOrder")} hint="Smaller numbers come first on the website.">
              <input {...register("sortOrder")} {...control_("sortOrder")} type="text" inputMode="numeric" />
            </Field>

            <Field name="icon" label="Icon" error={fieldError(errors, "icon")}>
              <select {...register("icon")} {...control_("icon")}>
                {originIcons.map((key) => (
                  <option key={key} value={key}>
                    {ORIGIN_ICON_LABELS[key]}
                  </option>
                ))}
              </select>
            </Field>

            <Field name="tone" label="Card color" error={fieldError(errors, "tone")}>
              <select {...register("tone")} {...control_("tone")}>
                {originTones.map((key) => (
                  <option key={key} value={key}>
                    {ORIGIN_TONE_LABELS[key]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Section>

        <Section title="Commodities" description={`What this hub supplies, listed on the card. Up to ${MAX_ORIGIN_ITEMS}.`}>
          <div className="space-y-5">
            {items.fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <LocalizedField name={`items.${index}`} label={`Commodity ${index + 1}`} required />
                </div>
                <button type="button" className={`${buttonSecondary} mt-5 px-2.5`} disabled={items.fields.length <= 1} onClick={() => items.remove(index)}>
                  <X className="size-4" aria-hidden />
                  <span className="sr-only">Remove commodity {index + 1}</span>
                </button>
              </div>
            ))}
          </div>

          {itemsError && (
            <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-300">
              {itemsError}
            </p>
          )}

          <button type="button" className={buttonSecondary} disabled={atMaxItems} onClick={() => items.append({ en: "", id: "" })}>
            <Plus className="size-4" aria-hidden />
            Add commodity
          </button>
        </Section>

        {notice && <FormMessage>{notice}</FormMessage>}
        {serverError && <FormMessage error>{serverError}</FormMessage>}

        <div className={actionBar}>
          <button type="submit" className={buttonPrimary} disabled={isSubmitting || deleting}>
            {mode === "create" ? "Create origin" : "Save changes"}
          </button>
          <Link href="/admin/origins" className={buttonSecondary}>
            Cancel
          </Link>

          {mode === "edit" && (
            <div className="ml-auto">
              <ConfirmButton
                title="Delete this origin?"
                description="It disappears from the website. This cannot be undone."
                confirmLabel="Delete"
                disabled={deleting || isSubmitting}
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
