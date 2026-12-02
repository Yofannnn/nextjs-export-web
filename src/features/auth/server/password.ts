import { hash, verify } from "@node-rs/argon2";
import { createLimiter } from "@/lib/limiter";

const limit = createLimiter(2);

export const hashPassword = (password: string): Promise<string> =>
  limit(() =>
    hash(password, {
      algorithm: 2,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    }),
  );

export async function verifyPassword(hashed: string, password: string): Promise<boolean> {
  try {
    return await limit(() => verify(hashed, password));
  } catch {
    return false;
  }
}
