"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { useRouter } from "@/i18n/navigation";

const REDIRECT_DELAY_MS = 3000;

export function useRedirectAfterSave() {
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const redirectAfterSave = (href: string, title: string) => {
    setRedirecting(true);
    toast.add({ type: "success", title, description: "Redirecting in 3 seconds...", timeout: REDIRECT_DELAY_MS });
    timer.current = setTimeout(() => router.push(href), REDIRECT_DELAY_MS);
  };

  return { redirecting, redirectAfterSave };
}
