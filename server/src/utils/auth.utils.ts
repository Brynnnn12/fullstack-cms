import bcrypt from "bcrypt";
// 1. Import tipe dari Prisma Client
import type { UserRole, Role } from "../../generated/prisma/client.js";

// 2. Definisikan Tipe Data Spesifik
// Karena di query kita pakai 'include: { role: true }',
// maka tipe datanya adalah UserRole digabung dengan Role.
type UserRoleWithRole = UserRole & { role: Role };

/**
 * Helper untuk ekstrak nama role.
 * Input sekarang Type-Safe, bukan 'any'.
 */
export const mapUserRoles = (userRoles: UserRoleWithRole[]): string[] => {
  return userRoles.map((ur) => ur.role.name);
};

/**
 * Helper verifikasi password.
 * Disederhanakan tanpa 'await' di return (karena returnnya sudah Promise).
 */
export const verifyPassword = (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Helper hash password untuk penyimpanan.
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};
