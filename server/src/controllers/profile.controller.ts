import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import {
  createSuccessResponse,
  createErrorResponse,
} from "../utils/apiResponse.js";
import { updateProfileSchema } from "../dtos/profile.validate.js";
import { validateInput } from "../utils/validation.js";
import { cleanObject } from "../utils/helpers.js"; // Helper sakti kita

export const updateProfileController = asyncHandler(
  async (req: Request, res: Response) => {
    // 1. Ambil User ID dari Token
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json(createErrorResponse("Anda belum login"));
      return;
    }

    // 2. Validasi & Bersihkan Input
    const validatedData = validateInput(updateProfileSchema, req.body);
    const updateData = cleanObject(validatedData); // Hapus field undefined

    // 3. Cek Apakah Profil Ada (Pakai count lebih cepat dari findUnique)
    const profileExists = await prisma.profile.count({
      where: { userId },
    });

    if (profileExists === 0) {
      res
        .status(404)
        .json(
          createErrorResponse("Profil tidak ditemukan. Silakan hubungi admin.")
        );
      return;
    }

    // 4. Lakukan Update
    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: updateData,
      // Opsional: Select field tertentu saja jika ada data sensitif
      // select: { fullName: true, phoneNumber: true, address: true }
    });

    // 5. Return Data Terbaru (PENTING BUAT FRONTEND)
    // Supaya React State bisa langsung diupdate tanpa fetch ulang
    res.json(
      createSuccessResponse("Profil berhasil diperbarui", updatedProfile)
    );
  }
);
