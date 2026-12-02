import "server-only";
import { getCurrentAdmin } from "@/features/auth/server/service";
import { AdminIdentity } from "@/features/auth/type";

export class AdminAuthError extends Error {
  constructor() {
    super("Admin sign-in required");
    this.name = "AdminAuthError";
  }
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new AdminAuthError();
  return admin;
}
