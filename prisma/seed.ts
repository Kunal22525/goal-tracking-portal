import { PrismaClient, RoleCode } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const DEFAULT_ORG_SLUG = process.env.DEFAULT_ORGANIZATION_SLUG ?? "default";

async function main() {
  const organization = await prisma.organization.upsert({
    where: { slug: DEFAULT_ORG_SLUG },
    update: {},
    create: {
      name: "Default Organization",
      slug: DEFAULT_ORG_SLUG,
      settings: { timezone: "UTC" },
    },
  });

  const roleDefinitions: { code: RoleCode; name: string; description: string }[] = [
    { code: RoleCode.EMPLOYEE, name: "Employee", description: "Individual contributor" },
    { code: RoleCode.MANAGER, name: "Manager", description: "L1 people manager" },
    { code: RoleCode.ADMIN, name: "Admin", description: "HR / system administrator" },
  ];

  for (const role of roleDefinitions) {
    await prisma.role.upsert({
      where: {
        organizationId_code: {
          organizationId: organization.id,
          code: role.code,
        },
      },
      update: { name: role.name, description: role.description },
      create: {
        organizationId: organization.id,
        code: role.code,
        name: role.name,
        description: role.description,
        isSystem: true,
        permissions: {},
      },
    });
  }

  const year = new Date().getFullYear();
  await prisma.performanceCycle.upsert({
    where: {
      organizationId_year_name: {
        organizationId: organization.id,
        year,
        name: `FY ${year}`,
      },
    },
    update: { isActive: true },
    create: {
      organizationId: organization.id,
      year,
      name: `FY ${year}`,
      startDate: new Date(`${year}-01-01`),
      endDate: new Date(`${year}-12-31`),
      isActive: true,
    },
  });

  console.log(`Seeded organization: ${organization.slug} (${organization.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
