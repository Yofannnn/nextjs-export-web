import { ADMIN_HOME, LOGIN_PATH } from "./constants";

type Router = {
  push: (href: string) => void;
};

export function goToSignIn(router: Router) {
  const next = window.location.pathname;

  router.push(`${LOGIN_PATH}?next=${encodeURIComponent(next)}`);
}

export function sanitizeRedirect(next: unknown): string {
  if (typeof next !== "string") return ADMIN_HOME;

  const value = next.trim();
  const insideAdmin = value === ADMIN_HOME || value.startsWith(`${ADMIN_HOME}/`) || value.startsWith(`${ADMIN_HOME}?`);

  if (!insideAdmin) return ADMIN_HOME;

  if (value.startsWith("//") || value.includes("\\") || /[\u0000-\u001f]/.test(value)) {
    return ADMIN_HOME;
  }

  if (
    value
      .split("?")[0]
      .split("/")
      .some((part) => part === ".." || part === ".")
  ) {
    return ADMIN_HOME;
  }

  if (value === LOGIN_PATH || value.startsWith(`${LOGIN_PATH}?`) || value.startsWith(`${LOGIN_PATH}/`)) {
    return ADMIN_HOME;
  }

  return value;
}
