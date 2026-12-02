import "server-only";
import { AdminAuthError } from "./requireAdmin";
import { fail, Result } from "@/lib/result";

export async function runAction<T>(body: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await body();
  } catch (error) {
    if (error instanceof AdminAuthError) return fail("forbidden", "You are not signed in.");
    console.error("[action] unexpected error", error);
    return fail("server", "Something went wrong. Please try again.");
  }
}
