import type { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { verifyToken } from "../utils/jwt.js"; // Pastikan path benar
import { createErrorResponse } from "../utils/apiResponse.js";

export const authMiddleware = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    // 1. Validasi Format Header
    // Header harus ada dan diawali "Bearer "
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res
        .status(401)
        .json(
          createErrorResponse(
            "Akses Ditolak: Token tidak ditemukan atau format salah"
          )
        );
      return;
    }

    // 2. Ambil Token (Hapus "Bearer " di depan)
    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json(createErrorResponse("Akses Ditolak: Token kosong"));
      return;
    }

    try {
      // 3. Verifikasi Token
      // Pastikan secret ada default value-nya biar gak crash kalau .env lupa
      const secret = process.env.JWT_SECRET || "rahasia_default_dev";

      const payload = verifyToken(token, secret);

      // 4. Tempel Payload ke Request
      // Agar controller selanjutnya bisa pakai `req.user.userId`
      req.user = payload;

      next(); // Lanjut ke Controller
    } catch (err: any) {
      if (err.name === "TokenExpiredError") {
        res
          .status(401)
          .json(createErrorResponse("Sesi berakhir, silakan login lagi"));
        return;
      }
      res.status(403).json(createErrorResponse("Token tidak valid"));
      return;
    }
  }
);
