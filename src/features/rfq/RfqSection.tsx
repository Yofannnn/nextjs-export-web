import { Mail, MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { siteConfig, whatsappUrl } from "@/config/site";
import { TextAnimate } from "@/components/ui/text-animate";
import { getRfqProductOptions } from "@/features/products/server/service";
import { RfqForm } from "./RfqForm";

export async function RfqSection() {
  const t = await getTranslations("Rfq");
  const products = await getRfqProductOptions();

  return (
    <section id="rfq" aria-labelledby="rfq-title" className="bg-page-alt py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <header className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <h2 id="rfq-title" className="font-display text-balance text-[clamp(2.25rem,4.6vw,3.75rem)] text-fg">
            {t("title")}
          </h2>
          <TextAnimate animation="blurIn" className="mt-5 max-w-[44ch] text-lg/relaxed text-fg-soft">
            {t("subtitle", { hours: siteConfig.rfqReplyHours })}
          </TextAnimate>

          <div className="mt-10 border-t-2 border-fg pt-4">
            <p className="font-semibold text-fg">{t("directTitle")}</p>
            <ul className="mt-3 space-y-2 text-fg-soft">
              <li>
                <a href={`mailto:${siteConfig.email}`} className="inline-flex items-center gap-2 underline decoration-crane decoration-2 underline-offset-4 hover:text-fg">
                  <Mail className="size-4" aria-hidden />
                  <TextAnimate animation="fadeIn" by="line">
                    {siteConfig.email}
                  </TextAnimate>
                </a>
              </li>
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 underline decoration-crane decoration-2 underline-offset-4 hover:text-fg">
                  <MessageCircle className="size-4" aria-hidden />
                  <TextAnimate animation="fadeIn" by="line">
                    {siteConfig.whatsapp}
                  </TextAnimate>
                </a>
              </li>
            </ul>
          </div>
        </header>

        <div className="rounded-md border border-line bg-surface p-6 sm:p-10 lg:col-span-7">
          <RfqForm products={products} contactEmail={siteConfig.email} replyHours={siteConfig.rfqReplyHours} />
        </div>
      </div>
    </section>
  );
}
