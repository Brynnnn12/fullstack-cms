import type { Request, Response, NextFunction } from "express";
import { createErrorResponse } from "../utils/apiResponse.js";
import { AppError } from "../utils/AppError.js"; // Import class tadi

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. Set Default Values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Terjadi kesalahan internal server";

  // 2. LOGGING (Sangat Penting buat Debugging!)
  // Jangan log error 400/401/404 (User Error), cukup log error 500 (Server Error)
  if (statusCode >= 500) {
    console.error("💥 SERVER ERROR:", err);
    // Di production, ganti console.error dengan Winston/Sentry
  }

  // 3. Handle Error Spesifik (Prisma / JWT)
  // Contoh: Menangani error unik Prisma biar pesannya manusiawi
  if (err.code === "P2002") {
    // Kode error unik prisma (Duplicate Entry)
    statusCode = 400;
    message = "Data sudah ada (Duplikat)";
  }
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Token tidak valid";
  }

  // 4. Siapkan Response
  // Jika Development, tampilkan Stack Trace biar gampang debug
  const errorDetails =
    process.env.NODE_ENV === "development"
      ? { stack: err.stack, raw: err }
      : null;

  res.status(statusCode).json(createErrorResponse(message, errorDetails));
};

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const message = `Route ${req.originalUrl} tidak ditemukan`;
  res.status(404).json(createErrorResponse(message));
};
