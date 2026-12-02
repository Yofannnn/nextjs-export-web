import { NextResponse, NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { LOGIN_PATH, SESSION_COOKIE } from "./features/auth/constants";

const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const locale = routing.locales.find((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  if (!locale) return intl(request);

  const pathnameWithoutLocale = pathname.slice(locale.length + 1) || "/";
  const isAdmin = pathnameWithoutLocale === "/admin" || pathnameWithoutLocale.startsWith("/admin/");

  if (isAdmin) {
    if (pathnameWithoutLocale !== LOGIN_PATH && !request.cookies.has(SESSION_COOKIE)) {
      const url = request.nextUrl.clone();

      url.pathname = `/${locale}${LOGIN_PATH}`;
      url.search = "";
      url.searchParams.set("next", pathname + search);

      return NextResponse.redirect(url);
    }
  }

  return intl(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
