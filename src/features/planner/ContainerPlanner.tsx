import { useTranslations } from "next-intl";
import { ContainerCalculator } from "./ContainerCalculator";

export function ContainerPlanner() {
  const t = useTranslations("Planner");

  return (
    <section id="calculator" aria-labelledby="planner-title" className="bg-ink py-24 text-reefer lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-5">
          <h2 id="planner-title" className="font-display text-balance text-[clamp(2.25rem,4.6vw,3.75rem)]">
            {t("title")}
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg/relaxed text-ice">{t("description")}</p>

          <div className="mt-10 border-t-2 border-crane pt-4">
            <p className="font-semibold">{t("routeTitle")}</p>
            <p className="mt-1 max-w-[46ch] text-ice">{t("route")}</p>
          </div>
        </div>

        <ContainerCalculator />
      </div>
    </section>
  );
}
