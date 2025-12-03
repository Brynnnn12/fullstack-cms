import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(1, "Full name is required").optional(),
  department: z.string().min(1, "Department is required").optional(),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  position: z.string().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
