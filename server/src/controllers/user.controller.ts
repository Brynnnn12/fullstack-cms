import asyncHandler from "express-async-handler";
import type { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { validateInput } from "../utils/validation.js";
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginatedResponse,
} from "../utils/apiResponse.js";
import { getPaginationParams, getPaginationMeta } from "../utils/pagination.js";
import { parseId, cleanObject } from "../utils/helpers.js";
import { hashPassword } from "../utils/auth.utils.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../validate/user.validate.js";

// Helper Select (Biar Output Konsisten)
const userSelectScope = {
  id: true,
  email: true,
  createdAt: true,
  updatedAt: true,
  profile: {
    select: {
      fullName: true,
      phoneNumber: true,
      department: true,
      position: true,
      address: true,
    },
  },
  userRoles: {
    select: {
      role: { select: { name: true } },
    },
  },
};

// --- GET USERS ---
export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, search, department } = req.query as any;
  const {
    page: currentPage,
    limit: itemsPerPage,
    skip,
  } = getPaginationParams(page, limit);

  // Dynamic Filter
  const whereClause: any = {};
  if (search) {
    whereClause.OR = [
      { email: { contains: search } },
      { profile: { fullName: { contains: search } } },
    ];
  }
  if (department) {
    whereClause.profile = { department };
  }

  const [users, totalItems] = await Promise.all([
    prisma.user.findMany({
      where: whereClause,
      skip,
      take: itemsPerPage,
      orderBy: { createdAt: "desc" },
      select: userSelectScope, // DRY: Pakai scope di atas
    }),
    prisma.user.count({ where: whereClause }),
  ]);

  const paginationMeta = getPaginationMeta(
    totalItems,
    currentPage,
    itemsPerPage
  );

  res.json(
    createPaginatedResponse(
      "Data karyawan berhasil diambil",
      users,
      paginationMeta
    )
  );
});

// --- GET USER BY ID ---
export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const userId = parseId(req.params.id);
  if (!userId) {
    res.status(400).json(createErrorResponse("ID Karyawan tidak valid"));
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelectScope,
  });

  if (!user) {
    res.status(404).json(createErrorResponse("Karyawan tidak ditemukan"));
    return;
  }

  res.json(createSuccessResponse("Detail karyawan berhasil diambil", user));
});

// --- CREATE USER (TRANSACTION) ---
export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const validatedData = validateInput(createUserSchema, req.body);

  const hashedPassword = await hashPassword(validatedData.password);

  try {
    const newUser = await prisma.$transaction(async (tx) => {
      // 1. Cek Email Duplikat (Biar errornya rapi)
      const exists = await tx.user.findUnique({
        where: { email: validatedData.email },
      });
      if (exists) throw new Error("Email sudah terdaftar");

      // 2. Create User + Profile + Role sekaligus
      return await tx.user.create({
        data: {
          email: validatedData.email,
          password: hashedPassword,
          profile: {
            create: {
              fullName: validatedData.fullName,
              phoneNumber: validatedData.phoneNumber || null,
              department: validatedData.department || "General",
              position: validatedData.position || null,
              address: validatedData.address || null,
            },
          },
          userRoles: {
            create: {
              role: { connect: { name: "STAFF" } }, // ✅ OTOMATIS STAFF
            },
          },
        },
        select: userSelectScope, // Return tanpa password
      });
    });

    res
      .status(201)
      .json(createSuccessResponse("Karyawan berhasil dibuat", newUser));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});
// --- UPDATE USER (TRANSACTION) ---
export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = parseId(req.params.id);
  if (!userId) {
    res.status(400).json(createErrorResponse("ID Karyawan tidak valid"));
    return;
  }

  const validatedData = validateInput(updateUserSchema, req.body);
  const cleanData = cleanObject(validatedData);

  try {
    const updatedUser = await prisma.$transaction(async (tx) => {
      // 1. Cek User Ada
      const exists = await tx.user.findUnique({ where: { id: userId } });
      if (!exists) throw new Error("Karyawan tidak ditemukan");

      // 2. Siapkan Data Update (Pakai Helper)
      const updateData = await prepareUserUpdateData(cleanData);

      // 3. Update
      return await tx.user.update({
        where: { id: userId },
        data: updateData,
        select: userSelectScope,
      });
    });

    res.json(
      createSuccessResponse("Karyawan berhasil diperbarui", updatedUser)
    );
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

// --- DELETE USER (TRANSACTION) ---
export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = parseId(req.params.id);
  if (!userId) {
    res.status(400).json(createErrorResponse("ID Karyawan tidak valid"));
    return;
  }

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Cek User & Relasi Peminjaman
      const user = await tx.user.findUnique({
        where: { id: userId },
        include: { _count: { select: { loans: true } } },
      });

      if (!user) throw new Error("Karyawan tidak ditemukan");

      // 2. Validasi Relasi (Safe Delete)
      if (user._count.loans > 0) {
        throw new Error(
          "Tidak dapat menghapus karyawan yang masih memiliki data peminjaman"
        );
      }

      // 3. Delete (Cascade profile & userRoles otomatis diurus DB jika schema benar)
      // Tapi kita bisa manual delete tabel terkait biar eksplisit
      await tx.userRole.deleteMany({ where: { userId } });
      await tx.profile.delete({ where: { userId } });
      await tx.user.delete({ where: { id: userId } });
    });

    res.json(createSuccessResponse("Karyawan berhasil dihapus", null));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

// ==========================================
//  HELPER FUNCTIONS
// ==========================================

// Helper untuk memisahkan data User, Profile, dan Role
const prepareUserUpdateData = async (data: any) => {
  const updateData: any = {};

  // 1. Data Utama User
  if (data.email) updateData.email = data.email;
  if (data.password) {
    updateData.password = await hashPassword(data.password);
  }

  // 2. Data Profile (Nested Update)
  const profileFields = [
    "fullName",
    "phoneNumber",
    "department",
    "position",
    "address",
  ];
  const profileData: any = {};

  profileFields.forEach((field) => {
    if (data[field] !== undefined) {
      profileData[field] = data[field];
    }
  });

  if (Object.keys(profileData).length > 0) {
    updateData.profile = { update: profileData };
  }

  // 3. Data Role (Pivot Update)
  if (data.role) {
    updateData.userRoles = {
      deleteMany: {}, // Reset role lama
      create: {
        role: { connect: { name: data.role } },
      },
    };
  }

  return updateData;
};
