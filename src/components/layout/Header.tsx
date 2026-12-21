import { Anchor } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { RfqLink } from "./RfqLink";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg">
          <Anchor className="size-5" aria-hidden />
          <span className="font-heading text-xl text-fg">{siteConfig.name}</span>
        </Link>

        <NavLinks className="hidden lg:block" />

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <LanguageSwitcher />
            <AnimatedThemeToggler duration={1000} />
            <RfqLink />
          </div>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
