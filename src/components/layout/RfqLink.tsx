import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function RfqLink({ className = "" }: { className?: string }) {
  const t = useTranslations("Header");

  return (
    <Link
      href="#rfq"
      className={`text-center inline-flex items-center justify-center rounded-md bg-crane px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className}`}
    >
      {t("rfq")}
    </Link>
  );
}
