import { z } from "zod";

// Schema untuk membuat user baru
export const createUserSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  fullName: z.string().min(2, "Nama lengkap minimal 2 karakter"),
  phoneNumber: z.string().optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  address: z.string().optional(),
  role: z.enum(["ADMIN", "STAFF"]).optional().default("STAFF"),
});

// Schema untuk update user
export const updateUserSchema = z
  .object({
    email: z.string().email("Email tidak valid").optional(),
    password: z.string().min(6, "Password minimal 6 karakter").optional(),
    fullName: z.string().min(2, "Nama lengkap minimal 2 karakter").optional(),
    phoneNumber: z.string().optional(),
    department: z.string().optional(),
    position: z.string().optional(),
    address: z.string().optional(),
    role: z.enum(["ADMIN", "STAFF"]).optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Minimal satu field harus diisi untuk update"
  );
