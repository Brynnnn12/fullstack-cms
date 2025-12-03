import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcrypt";

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST!,
  user: process.env.DATABASE_USER!,
  password: process.env.DATABASE_PASSWORD!,
  database: process.env.DATABASE_NAME!,
  connectionLimit: 1,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting seeder...");

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });

  const staffRole = await prisma.role.upsert({
    where: { name: "STAFF" },
    update: {},
    create: { name: "STAFF" },
  });

  console.log("Roles created:", {
    admin: adminRole.name,
    staff: staffRole.name,
  });

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: adminPassword,
      profile: {
        create: {
          fullName: "Administrator",
          department: "IT",
          phoneNumber: "08123456789",
          address: "Jakarta",
        },
      },
      userRoles: {
        create: {
          roleId: adminRole.id,
        },
      },
    },
  });

  console.log("Admin user created:", adminUser.email);

  // Create staff user
  const staffPassword = await bcrypt.hash("staff123", 10);
  const staffUser = await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: {
      email: "staff@example.com",
      password: staffPassword,
      profile: {
        create: {
          fullName: "Karyawan",
          department: "HR",
          phoneNumber: "08198765432",
          address: "Bandung",
        },
      },
      userRoles: {
        create: {
          roleId: staffRole.id,
        },
      },
    },
  });

  console.log("Staff user created:", staffUser.email);

  console.log("Seeder completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeder failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
