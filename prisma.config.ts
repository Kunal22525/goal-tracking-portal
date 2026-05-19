// Prisma 7 — datasource URLs for Supabase Postgres
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Runtime: pooled DATABASE_URL (6543). For migrations, set DATABASE_URL=DIRECT_URL temporarily.
    url: process.env["DATABASE_URL"],
  },
});
