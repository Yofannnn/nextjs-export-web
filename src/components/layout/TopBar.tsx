import { useTranslations } from "next-intl";
import { siteConfig, whatsappUrl } from "@/config/site";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react";

const linkClass =
  "items-center gap-1.5 underline-offset-4 transition-colors hover:text-reefer hover:underline hover:decoration-crane hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crane";

export function TopBar() {
  const t = useTranslations("TopBar");

  return (
    <div className="bg-ink-deep text-[13px] text-ice">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <p className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="size-3.5 shrink-0 text-crane" aria-hidden />
          <span className="truncate">{t("certified", { nib: siteConfig.nib })}</span>
          <span aria-hidden className="hidden h-3 w-px bg-ice/30 lg:block" />
          <span className="hidden text-ice/70 lg:inline">{t("gateway")}</span>
        </p>

        <div className="flex shrink-0 items-center gap-5">
          <a href={`mailto:${siteConfig.email}`} className={`${linkClass} hidden sm:inline-flex`}>
            <Mail className="size-3.5" aria-hidden />
            {siteConfig.email}
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex`}>
            <MessageCircle className="size-3.5" aria-hidden />
            {siteConfig.whatsapp}
          </a>
        </div>
      </div>
    </div>
  );
}
