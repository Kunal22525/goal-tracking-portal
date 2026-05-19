import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getDatabasePool } from "@/lib/db/connection";
import { isDatabaseConfigured } from "@/lib/env/server";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  if (!isDatabaseConfigured) {
    throw new Error(
      "DATABASE_URL is not configured. Prisma cannot connect to Supabase Postgres.",
    );
  }

  const pool = getDatabasePool();
  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

/**
 * Prisma client singleton — server-side only.
 *
 * Connects via Supabase pooler (DATABASE_URL). Bypasses Supabase RLS because
 * it uses the Postgres role from the connection string. Enforce authorization
 * in application services (see lib/rbac).
 */
function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    return Reflect.get(getPrismaClient(), prop);
  },
});

if (process.env.NODE_ENV !== "production") {
  // Eager init in dev for faster first query feedback
  try {
    if (isDatabaseConfigured) {
      globalForPrisma.prisma = createPrismaClient();
    }
  } catch {
    // DATABASE_URL missing during static analysis — ignore
  }
}
