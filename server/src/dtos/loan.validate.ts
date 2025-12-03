import { z } from "zod";
import { LoanStatus } from "../interfaces/loan.js";

export const createLoanSchema = z.object({
  // userId: z.coerce.number().int().positive("User ID must be positive integer"),  <-- HAPUS BARIS INI
  assetId: z.coerce
    .number()
    .int()
    .positive("Asset ID must be positive integer"),
  borrowDate: z.coerce
    .date()
    .optional()
    .default(() => new Date()),
  dueDate: z.coerce
    .date()
    .refine((date) => date > new Date(), "Due date must be in the future"),
  notes: z.string().optional(),
});

export const updateLoanSchema = z.object({
  returnDate: z.coerce.date().optional(),
  status: z.nativeEnum(LoanStatus).optional(),
  notes: z.string().optional(),
});

export type CreateLoanInput = z.infer<typeof createLoanSchema>;
export type UpdateLoanInput = z.infer<typeof updateLoanSchema>;
