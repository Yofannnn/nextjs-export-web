"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, get, useFieldArray, useForm, useFormContext, useWatch, FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { slugify } from "@/lib/slug";
import { goToSignIn } from "@/features/auth/utils";
import { Field, Section, fieldError, fieldId, inputClass } from "@/components/shared/FormField";
import { LocalizedField } from "@/components/shared/LocalizedField";
import { Archive, ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { createProductAction, updateProductAction } from "./server/actions";
import { ShippingOption } from "./types";
import { productFormSchema, productStatuses, shippingOptionList, storageTypes, ProductFormType } from "./schema";

type Option = { id: string; name: string };

const STATUS_LABELS: Record<(typeof productStatuses)[number], string> = {
  active: "Active: visible on the site, buyers can request it",
  "coming-soon": "Coming soon: visible, but not requestable",
  draft: "Draft: hidden",
  archived: "Archived: hidden, kept for old inquiries",
};
const STORAGE_LABELS: Record<(typeof storageTypes)[number], string> = {
  frozen: "Frozen",
  chilled: "Chilled",
  ambient: "Ambient (dry)",
};
const SHIPPING_LABELS: Record<ShippingOption, string> = {
  "dry-20ft": "Dry container 20ft",
  "dry-40ft": "Dry container 40ft",
  "reefer-20ft": "Reefer 20ft",
  "reefer-40ft": "Reefer 40ft (high-cube)",
  flexibag: "Flexibag",
  "air-freight": "Air freight",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const buttonBase =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60";
const buttonPrimary = `${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700`;
const buttonSecondary = `${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
const iconButton =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

type CheckboxName = "shippingOptions" | "months" | "certifications" | "documents";

function CheckboxGroup({
  name,
  legend,
  hint,
  options,
  columns = "sm:grid-cols-2",
}: {
  name: CheckboxName;
  legend: string;
  hint?: string;
  options: { value: string; label: string }[];
  columns?: string;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProductFormType>();
  const error = fieldError(errors, name);

  return (
    <fieldset aria-describedby={error ? `${fieldId(name)}-error` : undefined}>
      <legend className="mb-1 text-xs font-bold uppercase text-slate-700">{legend}</legend>
      {hint && <p className="mb-2 text-xs text-slate-500">{hint}</p>}
      <div className={`grid grid-cols-2 gap-2 ${columns}`}>
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 has-checked:border-emerald-600 has-checked:bg-emerald-50"
          >
            <input type="checkbox" value={o.value} {...register(name)} className="size-4 accent-emerald-600" />
            {o.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${fieldId(name)}-error`} className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function ProductForm({
  mode,
  productId,
  defaultValues,
  categories,
  certifications,
  documents,
}: {
  mode: "create" | "edit";
  productId?: string;
  defaultValues: ProductFormType;
  categories: Option[];
  certifications: Option[];
  documents: Option[];
}) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const methods = useForm<ProductFormType>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  });
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, dirtyFields, submitCount, isSubmitting },
  } = methods;

  const specs = useFieldArray({ control, name: "specs" });
  const images = useFieldArray({ control, name: "images" });
  const imageValues = useWatch({ control, name: "images" });
  const nameEn = useWatch({ control, name: "name.en" });
  const yearRound = useWatch({ control, name: "yearRound" });
  const slugEdited = !!dirtyFields.slug;

  useEffect(() => {
    if (mode === "create" && !slugEdited) setValue("slug", slugify(nameEn ?? ""));
  }, [mode, slugEdited, nameEn, setValue]);

  const message = (path: FieldPath<ProductFormType>) => fieldError(errors, path);

  const control_ = (path: FieldPath<ProductFormType>) => ({
    id: fieldId(path),
    "aria-invalid": !!get(errors, path),
    "aria-describedby": get(errors, path) ? `${fieldId(path)}-error` : undefined,
    className: inputClass(!!get(errors, path)),
  });

  const onSubmit = async (values: ProductFormType) => {
    setNotice(null);
    setServerError(null);

    const result = mode === "edit" && productId ? await updateProductAction(productId, values) : await createProductAction(values);

    if (result.ok) {
      if (mode === "create") router.push("/admin/products");
      else setNotice("Saved.");
      router.refresh();
      return;
    }

    if (result.code === "forbidden") {
      goToSignIn(router);
      return;
    }

    Object.entries(result.fieldErrors ?? {}).forEach(([path, message], index) => setError(path as FieldPath<ProductFormType>, { type: "server", message }, { shouldFocus: index === 0 }));
    setServerError(result.message);
  };

  const errorCount = Object.keys(errors).length;

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Section title="Basics" description="Name, address of the product page and where it appears.">
          <LocalizedField name="name" label="Product name" required />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field
              name="slug"
              label="Slug"
              required
              error={message("slug")}
              hint={mode === "create" ? "Built from the English name. Cannot be changed after saving." : "Locked: changing it would break links and old inquiries."}
            >
              <input {...register("slug")} {...control_("slug")} type="text" readOnly={mode === "edit"} />
            </Field>

            <Field name="categoryId" label="Category" required error={message("categoryId")}>
              <select {...register("categoryId")} {...control_("categoryId")}>
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field name="status" label="Status" error={message("status")}>
              <select {...register("status")} {...control_("status")}>
                {productStatuses.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>

            <Field name="sortOrder" label="Sort order" error={message("sortOrder")} hint="Smaller numbers appear first.">
              <input {...register("sortOrder")} {...control_("sortOrder")} type="text" inputMode="numeric" />
            </Field>
          </div>

          <LocalizedField name="summary" label="Short description" required multiline rows={3} hint="Shown on the product card. Two lines are visible, the rest is cut." />
        </Section>

        <Section title="Origin" description="Where the product is sourced from.">
          <Field name="originRegions" label="Regions" required error={message("originRegions")} hint="Separate with commas, e.g. Trenggalek, Malang">
            <input {...register("originRegions")} {...control_("originRegions")} type="text" />
          </Field>
          <LocalizedField name="originNote" label="Origin note" hint="Optional, e.g. “Prigi Bay coast”." />
        </Section>

        <Section title="Order and shipping" description="Minimum order and how the cargo travels.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Field name="moqValue" label="Minimum order (MT)" required error={message("moqValue")}>
              <input {...register("moqValue")} {...control_("moqValue")} type="text" inputMode="decimal" />
            </Field>
            <Field name="storage" label="Storage" error={message("storage")}>
              <select {...register("storage")} {...control_("storage")}>
                {storageTypes.map((s) => (
                  <option key={s} value={s}>
                    {STORAGE_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field name="temperatureC" label="Temperature (°C)" error={message("temperatureC")} hint="Optional, e.g. -18">
              <input {...register("temperatureC")} {...control_("temperatureC")} type="text" inputMode="numeric" />
            </Field>
          </div>

          <LocalizedField name="moqNote" label="Minimum order note" hint="Optional, e.g. “1×20' FCL”." />

          <CheckboxGroup name="shippingOptions" legend="Shipping options" options={shippingOptionList.map((o) => ({ value: o, label: SHIPPING_LABELS[o] }))} columns="sm:grid-cols-3" />
        </Section>

        <Section title="Availability" description="When buyers can expect supply.">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" {...register("yearRound")} className="size-4 accent-emerald-600" />
            Available year-round
          </label>

          <CheckboxGroup
            name="months"
            legend={yearRound ? "Peak months (optional)" : "Harvest months (required)"}
            options={MONTHS.map((label, i) => ({ value: String(i + 1), label }))}
            columns="sm:grid-cols-6"
          />

          <LocalizedField name="availabilityNote" label="Availability note" hint="Optional, e.g. “Weekly shipments”." />
        </Section>

        <Section title="Certifications and documents" description="Certifications are held by the company. Export documents are issued per shipment.">
          <CheckboxGroup name="certifications" legend="Certifications" options={certifications.map((c) => ({ value: c.id, label: c.name }))} columns="sm:grid-cols-3" />
          <CheckboxGroup name="documents" legend="Export documents" options={documents.map((d) => ({ value: d.id, label: d.name }))} columns="sm:grid-cols-3" />
        </Section>

        <Section title="Technical specifications" description="Free-form rows shown in the product dialog, e.g. Grade, Packaging.">
          {specs.fields.length === 0 && <p className="text-sm text-slate-500">No specifications yet.</p>}
          <ul className="space-y-4">
            {specs.fields.map((field, index) => (
              <li key={field.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
                <LocalizedField name={`specs.${index}.label`} label="Label" required />
                <LocalizedField name={`specs.${index}.value`} label="Value" required />
                <div className="flex gap-2">
                  <button type="button" className={iconButton} aria-label={`Move specification ${index + 1} up`} disabled={index === 0} onClick={() => specs.move(index, index - 1)}>
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Move specification ${index + 1} down`}
                    disabled={index === specs.fields.length - 1}
                    onClick={() => specs.move(index, index + 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </button>
                  <button type="button" className={`${iconButton} text-red-600`} aria-label={`Remove specification ${index + 1}`} onClick={() => specs.remove(index)}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" className={buttonSecondary} onClick={() => specs.append({ label: { en: "", id: "" }, value: { en: "", id: "" } })}>
            <Plus className="size-4" aria-hidden />
            Add specification
          </button>
        </Section>

        <Section title="Images" description="The first image is the cover shown on the card. Use full image URLs.">
          {images.fields.length === 0 && <p className="text-sm text-slate-500">No images yet. The card shows a placeholder icon.</p>}
          <ul className="space-y-4">
            {images.fields.map((field, index) => {
              const url = imageValues?.[index]?.url ?? "";
              const previewable = /^https?:\/\//.test(url ?? "");
              return (
                <li key={field.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-[10px] text-slate-400">
                      {previewable ? <Image src={url} alt="" width={80} height={80} className="size-full object-cover" /> : "preview"}
                    </div>
                    <Field name={`images.${index}.url`} label={index === 0 ? "Image URL (cover)" : "Image URL"} required error={message(`images.${index}.url`)} className="flex-1">
                      <input {...register(`images.${index}.url`)} {...control_(`images.${index}.url`)} type="url" placeholder="https://..." />
                    </Field>
                  </div>
                  <LocalizedField name={`images.${index}.alt`} label="Alt text" required hint="Describes the picture for screen readers and search engines." />
                  <div className="flex gap-2">
                    <button type="button" className={iconButton} aria-label={`Move image ${index + 1} up`} disabled={index === 0} onClick={() => images.move(index, index - 1)}>
                      <ArrowUp className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      aria-label={`Move image ${index + 1} down`}
                      disabled={index === images.fields.length - 1}
                      onClick={() => images.move(index, index + 1)}
                    >
                      <ArrowDown className="size-4" aria-hidden />
                    </button>
                    <button type="button" className={`${iconButton} text-red-600`} aria-label={`Remove image ${index + 1}`} onClick={() => images.remove(index)}>
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <button type="button" className={buttonSecondary} onClick={() => images.append({ url: "", alt: { en: "", id: "" } })}>
            <Plus className="size-4" aria-hidden />
            Add image
          </button>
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
          <button type="submit" className={buttonPrimary} disabled={isSubmitting}>
            {mode === "create" ? "Create product" : "Save changes"}
          </button>
          <Link href="/admin/products" className={buttonSecondary}>
            Cancel
          </Link>

          {mode === "edit" && (
            <button
              type="button"
              className={`${buttonSecondary} ml-auto text-red-700`}
              onClick={() => {
                if (window.confirm("Archive this product? It disappears from the website. Press Save changes to apply.")) {
                  setValue("status", "archived", { shouldDirty: true });
                }
              }}
            >
              <Archive className="size-4" aria-hidden />
              Archive
            </button>
          )}

          {submitCount > 0 && errorCount > 0 && !serverError && (
            <p role="alert" className="w-full text-sm font-semibold text-red-600">
              Please fix the highlighted fields ({errorCount} {errorCount === 1 ? "section has" : "sections have"} errors).
            </p>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
