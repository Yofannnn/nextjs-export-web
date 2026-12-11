/** Manage admin accounts from the terminal. There is no sign-up page, on purpose.
 *
 * npm run admin:create -- you@company.com    create an account (asks for the password, hidden)
 * npm run admin:password -- you@company.com  set a new password (also signs that admin out everywhere)
 * npm run admin:unlock -- you@company.com    lift a lock after too many wrong passwords
 * npm run admin:list                         list accounts (never shows passwords)
 *
 * Without a terminal (scripts, CI) the password is read from the ADMIN_PASSWORD environment variable.
 */

import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/features/auth/server/password";
import { newEmailSchema, newPasswordSchema } from "../src/features/auth/schema";
import { createInterface } from "node:readline/promises";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const usage = `Usage:
  npm run admin:create -- <email>
  npm run admin:password -- <email>
  npm run admin:unlock -- <email>
  npm run admin:list`;

class UserError extends Error {}

function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    stdin.setRawMode(true);
    process.stdout.write(question);
    stdin.resume();
    stdin.setEncoding("utf8");

    let typed = "";
    const finish = (action: () => void) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      process.stdout.write("\n");
      action();
    };
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\u0003") return finish(() => reject(new UserError("Cancelled.")));
        if (char === "\r" || char === "\n" || char === "\u0004") return finish(() => resolve(typed));
        if (char === "\u007f" || char === "\b") typed = typed.slice(0, -1);
        else typed += char;
      }
    };
    stdin.on("data", onData);
  });
}

async function askVisible(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

async function readEmail(arg: string | undefined): Promise<string> {
  const raw = arg ?? (process.stdin.isTTY ? await askVisible("Email: ") : "");
  const email = raw.trim().toLowerCase();
  const parsed = newEmailSchema.safeParse(email);
  if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
  return email;
}

async function readNewPassword(): Promise<string> {
  if (!process.stdin.isTTY) {
    const fromEnv = process.env.ADMIN_PASSWORD;
    if (!fromEnv) throw new UserError("No terminal available. Set the ADMIN_PASSWORD environment variable.");
    const parsed = newPasswordSchema.safeParse(fromEnv);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    return fromEnv;
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    const password = await askHidden("New password (at least 12 characters): ");
    const parsed = newPasswordSchema.safeParse(password);
    if (!parsed.success) {
      console.log(parsed.error.issues[0].message);
      continue;
    }
    if (password !== (await askHidden("Type it again: "))) {
      console.log("The two passwords are not the same.");
      continue;
    }
    return password;
  }
  throw new UserError("Too many tries.");
}

type Db = PrismaClient;

async function createAdmin(db: Db, emailArg?: string) {
  const email = await readEmail(emailArg);
  if (await db.admin.findUnique({ where: { email } })) {
    throw new UserError(`An admin with the email ${email} already exists.`);
  }
  const passwordHash = await hashPassword(await readNewPassword());
  await db.admin.create({ data: { email, passwordHash } });
  console.log(`Admin ${email} created. They can sign in at /admin/login.`);
}

async function setPassword(db: Db, emailArg?: string) {
  const email = await readEmail(emailArg);
  const admin = await db.admin.findUnique({ where: { email } });
  if (!admin) throw new UserError(`No admin with the email ${email}.`);

  const passwordHash = await hashPassword(await readNewPassword());
  const [, signedOut] = await db.$transaction([
    db.admin.update({
      where: { id: admin.id },
      data: { passwordHash, failedLogins: 0, lockedUntil: null },
    }),
    db.adminSession.deleteMany({ where: { adminId: admin.id } }),
  ]);
  console.log(`Password changed for ${email}. ${signedOut.count} open session(s) signed out.`);
}

async function unlock(db: Db, emailArg?: string) {
  const email = await readEmail(emailArg);
  const result = await db.admin.updateMany({ where: { email }, data: { failedLogins: 0, lockedUntil: null } });
  if (result.count === 0) throw new UserError(`No admin with the email ${email}.`);
  console.log(`${email} can sign in again.`);
}

async function list(db: Db) {
  const admins = await db.admin.findMany({ orderBy: { createdAt: "asc" } });
  if (admins.length === 0) return console.log("No admins yet. Create one with: npm run admin:create -- you@company.com");
  const now = new Date();
  for (const a of admins) {
    const locked = a.lockedUntil && a.lockedUntil > now ? `LOCKED until ${a.lockedUntil.toISOString()}` : "ok";
    const last = a.lastLoginAt ? a.lastLoginAt.toISOString() : "never";
    console.log(`${a.email}  | created ${a.createdAt.toISOString()} | last sign-in ${last} | ${locked}`);
  }
}

async function main() {
  const [command, arg] = process.argv.slice(2);
  if (!["create", "password", "unlock", "list"].includes(command ?? "")) {
    console.log(usage);
    process.exitCode = command ? 1 : 0;
    return;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new UserError("DATABASE_URL is not set (put it in .env.local).");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    if (command === "create") await createAdmin(db, arg);
    if (command === "password") await setPassword(db, arg);
    if (command === "unlock") await unlock(db, arg);
    if (command === "list") await list(db);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof UserError ? error.message : error);
  process.exitCode = 1;
});
