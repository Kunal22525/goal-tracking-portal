import { Pool, type PoolConfig } from "pg";
import { requireServerEnv, serverEnv } from "@/lib/env/server";

const globalForPool = globalThis as unknown as { pgPool: Pool | undefined };

/**
 * Supabase Postgres pool for Prisma adapter.
 *
 * Use DATABASE_URL with the **transaction pooler** (port 6543, pgbouncer=true)
 * for serverless/Next.js runtime queries.
 *
 * Use DIRECT_URL (port 5432) only for Prisma migrations via prisma.config.ts.
 */
export function createDatabasePool(): Pool {
  const connectionString = serverEnv.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add your Supabase connection string to .env",
    );
  }

  const config: PoolConfig = {
    connectionString,
    max: process.env.NODE_ENV === "production" ? 10 : 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
    ssl:
      connectionString.includes("localhost") || connectionString.includes("127.0.0.1")
        ? undefined
        : { rejectUnauthorized: false },
  };

  return new Pool(config);
}

export function getDatabasePool(): Pool {
  if (!globalForPool.pgPool) {
    globalForPool.pgPool = createDatabasePool();
  }
  return globalForPool.pgPool;
}

export function getDirectDatabaseUrl(): string {
  return requireServerEnv("DIRECT_URL");
}

export function getPooledDatabaseUrl(): string {
  return requireServerEnv("DATABASE_URL");
}
