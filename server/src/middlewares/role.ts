import type { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import { createErrorResponse } from "../utils/apiResponse.js";

/**
 * Middleware untuk membatasi akses berdasarkan Role.
 * Bisa menerima satu string atau array string.
 * Contoh: requireRole("ADMIN") atau requireRole(["ADMIN", "MANAGER"])
 */
export const requireRole = (allowedRoles: string | string[]) => {
  return asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      // 1. Cek Autentikasi (Defensive Programming)
      // Meskipun biasanya ditaruh setelah authMiddleware, kita cek lagi biar aman.
      if (!req.user?.userId) {
        res.status(401).json(createErrorResponse("Autentikasi diperlukan"));
        return;
      }

      // Normalisasi input jadi Array biar seragam
      const rolesToCheck = Array.isArray(allowedRoles)
        ? allowedRoles
        : [allowedRoles];

      // 2. Query Database (Cek Tabel Pivot UserRole)
      // Kita cari apakah user punya SALAH SATU dari role yang diizinkan
      const userHasRole = await prisma.userRole.findFirst({
        where: {
          userId: req.user.userId,
          role: {
            name: { in: rolesToCheck }, // Syntax 'in' untuk cek banyak role sekaligus
          },
        },
      });

      // 3. Validasi
      if (!userHasRole) {
        res
          .status(403)
          .json(
            createErrorResponse(
              `Akses ditolak. Memerlukan salah satu dari peran berikut: ${rolesToCheck.join(
                ", "
              )}`
            )
          );
        return;
      }

      // Lolos
      next();
    }
  );
};
