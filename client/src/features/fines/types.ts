import { z } from "zod";

// Enums sesuai dengan backend
export const FineType = {
  LATE: "LATE",
  DAMAGE: "DAMAGE",
  LOSS: "LOSS",
} as const;

export const FineStatus = {
  ESTIMATING: "ESTIMATING",
  UNPAID: "UNPAID",
  PAID: "PAID",
  WAIVED: "WAIVED",
} as const;

export type FineType = (typeof FineType)[keyof typeof FineType];
export type FineStatus = (typeof FineStatus)[keyof typeof FineStatus];

// Interface untuk Fine
export interface Fine {
  id: number;
  loanId: number;
  amount: number;
  type: FineType;
  status: FineStatus;
  description?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  loan?: {
    asset: {
      name: string;
      code: string;
    };
    user: {
      profile: {
        fullName: string;
      };
    };
  };
}

// Input types untuk API
export interface CreateFineInput {
  loanId: number;
  amount?: number;
  type: FineType;
  description?: string;
}

export interface UpdateFineInput {
  amount?: number;
  type?: FineType;
  status?: FineStatus;
  description?: string;
  paidAt?: Date;
}

export interface PayFineInput {
  paidAt?: Date;
  notes?: string;
}

// Query parameters untuk get fines
export interface GetFinesParams {
  page?: number;
  limit?: number;
  status?: FineStatus;
  type?: FineType;
}

// Form schemas menggunakan Zod
export const createFineSchema = z.object({
  loanId: z.number().int().positive("Loan ID harus positif"),
  type: z.nativeEnum(FineType),
  description: z.string().optional(),
  amount: z.number().int().min(0).optional(),
});

export const updateFineSchema = z.object({
  amount: z.number().int().min(0).optional(),
  description: z.string().optional(),
  type: z.nativeEnum(FineType).optional(),
});

export const payFineSchema = z.object({
  paidAt: z.date().optional(),
  notes: z.string().optional(),
});

// Type inference dari schemas
export type CreateFineFormData = z.infer<typeof createFineSchema>;
export type UpdateFineFormData = z.infer<typeof updateFineSchema>;
export type PayFineFormData = z.infer<typeof payFineSchema>;
