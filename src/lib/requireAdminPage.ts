import "server-only";
import { redirect } from "next/navigation";
import { LOGIN_PATH } from "@/features/auth/constants";
import { getCurrentAdmin } from "@/features/auth/server/service";
import { AdminIdentity } from "@/features/auth/type";

export async function requireAdminPage(): Promise<AdminIdentity> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect(LOGIN_PATH);
  return admin;
}
