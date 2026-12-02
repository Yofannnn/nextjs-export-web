"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm, type FieldPath } from "react-hook-form";
import { Field, fieldError } from "@/components/shared/FormField";
import { loginSchema, type LoginType } from "./schema";
import { loginAction } from "./server/actions";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const methods = useForm<LoginType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", next },
  });

  const {
    register,
    handleSubmit,
    resetField,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = methods;

  const onSubmit = async (values: LoginType) => {
    setError(null);

    const result = await loginAction(values);

    if (result.ok) {
      router.replace(result.data.redirectTo);
      router.refresh();
      return;
    }

    resetField("password");

    Object.entries(result.fieldErrors ?? {}).forEach(([path, message], index) => setFieldError(path as FieldPath<LoginType>, { type: "server", message }, { shouldFocus: index === 0 }));

    setError(result.message);
  };

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field name="email" label="Email" required error={fieldError(errors, "email")}>
          <input
            {...register("email")}
            id="login-email"
            type="email"
            autoComplete="username"
            autoFocus
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined}
          />
        </Field>

        <Field name="password" label="Password" required error={fieldError(errors, "password")}>
          <input
            {...register("password")}
            id="login-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "login-password-error" : undefined}
          />
        </Field>

        {error && (
          <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <LogIn className="size-4" aria-hidden />}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </FormProvider>
  );
}
