import { z } from "zod";
import { FineType, FineStatus } from "../interfaces/fine.js";

export const createFineSchema = z.object({
  loanId: z.coerce.number().int().positive("Loan ID must be positive integer"),
  type: z.nativeEnum(FineType),
  description: z.string().optional(),
  // KITA BUAT OPTIONAL:
  amount: z.coerce.number().int().min(0).optional(), // Boleh kosong (nanti ambil harga aset)
  status: z.nativeEnum(FineStatus).optional(), // Default nanti UNPAID
});

// 1. Schema Edit Info (Cuma boleh edit nominal & deskripsi)
export const updateFineDetailsSchema = z.object({
  amount: z.coerce.number().int().min(0).optional(),
  description: z.string().optional(),
  type: z.nativeEnum(FineType).optional(),
});

// 2. Schema Bayar (Opsional: tanggal bayar, default NOW)
export const payFineSchema = z.object({
  paidAt: z.coerce.date().optional(),
  notes: z.string().optional(), // Catatan pembayaran (misal: Transfer BCA)
});

export const updateFineSchema = z.object({
  amount: z.coerce
    .number()
    .int()
    .positive("Amount must be positive integer")
    .optional(),
  type: z.nativeEnum(FineType).optional(),
  status: z.nativeEnum(FineStatus).optional(),
  description: z.string().optional(),
  paidAt: z.coerce.date().optional(),
});

export type CreateFineInput = z.infer<typeof createFineSchema>;
export type UpdateFineInput = z.infer<typeof updateFineSchema>;
