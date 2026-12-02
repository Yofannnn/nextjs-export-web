import { z } from "zod";

export const requiredLocalized = (max: number) =>
  z.object({
    en: z.string().trim().min(1, "English text is required").max(max, `Keep it under ${max} characters`),
    id: z.string().trim().max(max, `Keep it under ${max} characters`),
  });

export const optionalLocalized = (max: number) =>
  z.object({
    en: z.string().trim().max(max, `Keep it under ${max} characters`),
    id: z.string().trim().max(max, `Keep it under ${max} characters`),
  });

export const numeric = (label: string, opts: { min?: number; max?: number; integer?: boolean; optional?: boolean }) =>
  z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (value === "") {
        if (!opts.optional) ctx.addIssue({ code: "custom", message: `${label} is required` });
        return;
      }
      const n = Number(value.replace(",", "."));
      if (!Number.isFinite(n)) {
        ctx.addIssue({ code: "custom", message: `${label} must be a number` });
      } else if (opts.integer && !Number.isInteger(n)) {
        ctx.addIssue({ code: "custom", message: `${label} must be a whole number` });
      } else if (opts.min !== undefined && n < opts.min) {
        ctx.addIssue({ code: "custom", message: `${label} must be at least ${opts.min}` });
      } else if (opts.max !== undefined && n > opts.max) {
        ctx.addIssue({ code: "custom", message: `${label} must be at most ${opts.max}` });
      }
    });

export const codeField = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `Keep it under ${max} characters`)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");
