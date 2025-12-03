import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import { validateInput } from "../utils/validation.js";
import { createLoanSchema, updateLoanSchema } from "../dtos/loan.validate.js";
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginatedResponse,
} from "../utils/apiResponse.js";
import { getPaginationParams, getPaginationMeta } from "../utils/pagination.js";
import { parseId, cleanObject, mapUndefinedToNull } from "../utils/helpers.js";

export const getLoans = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = req.query as { page?: string; limit?: string };
  const {
    page: currentPage,
    limit: itemsPerPage,
    skip,
  } = getPaginationParams(page, limit);

  // Ambil user dari token
  const userId = req.user?.userId;
  const userRoles = req.user?.roles || [];

  // Buat where clause berdasarkan role
  let whereClause: any = {};

  // Jika bukan ADMIN, filter hanya loans milik user sendiri
  if (!userRoles.includes("ADMIN")) {
    whereClause.userId = userId;
  }

  const [loans, totalItems] = await Promise.all([
    prisma.loan.findMany({
      where: whereClause,
      skip,
      take: itemsPerPage,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        borrowDate: true,
        dueDate: true,
        returnDate: true,
        status: true,
        notes: true,
        asset: {
          select: { name: true, code: true },
        },
        user: {
          select: {
            email: true,
            profile: { select: { fullName: true } },
          },
        },
      },
    }),
    prisma.loan.count({ where: whereClause }),
  ]);

  const paginationMeta = getPaginationMeta(
    totalItems,
    currentPage,
    itemsPerPage
  );

  res.json(
    createPaginatedResponse(
      "Data peminjaman berhasil diambil",
      loans,
      paginationMeta
    )
  );
});

export const getLoanById = asyncHandler(async (req: Request, res: Response) => {
  const loanId = parseId(req.params.id);
  if (!loanId) {
    res.status(400).json(createErrorResponse("ID Peminjaman tidak valid"));
    return;
  }

  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    select: {
      id: true,
      borrowDate: true,
      dueDate: true,
      returnDate: true,
      status: true,
      notes: true,
      asset: {
        select: { name: true, code: true },
      },
      user: {
        select: {
          email: true,
          profile: { select: { fullName: true } },
        },
      },
    },
  });

  if (!loan) {
    res.status(404).json(createErrorResponse("Peminjaman tidak ditemukan"));
    return;
  }

  res.json(createSuccessResponse("Detail peminjaman berhasil diambil", loan));
});

export const createLoan = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  if (!userId) {
    res
      .status(401)
      .json(createErrorResponse("Anda belum login (Token tidak valid)"));
    return;
  }

  const validatedData = validateInput(createLoanSchema, req.body);

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Cek User
      const user = await tx.user.findUnique({ where: { id: userId } });
      if (!user) throw new Error("Pengguna tidak ditemukan di database");

      // 2. Cek Aset
      const asset = await tx.asset.findUnique({
        where: { id: validatedData.assetId },
      });
      if (!asset) throw new Error("Aset tidak ditemukan");
      if (asset.status !== "AVAILABLE")
        throw new Error("Aset sedang tidak tersedia (Sedang dipinjam/rusak)");

      // 3. Buat Peminjaman
      const loan = await tx.loan.create({
        data: mapUndefinedToNull({
          ...validatedData,
          userId: userId, // Ambil dari token
        }),
        select: {
          id: true,
          borrowDate: true,
          dueDate: true,
          status: true,
          asset: { select: { name: true, code: true } },
          user: {
            select: {
              email: true,
              profile: { select: { fullName: true } },
            },
          },
        },
      });

      // 4. Update Status Aset
      await tx.asset.update({
        where: { id: validatedData.assetId },
        data: { status: "BORROWED" },
      });

      return loan;
    });

    res
      .status(201)
      .json(createSuccessResponse("Peminjaman berhasil dibuat", result));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

export const updateLoan = asyncHandler(async (req: Request, res: Response) => {
  const loanId = parseId(req.params.id);
  if (!loanId) {
    res.status(400).json(createErrorResponse("ID Peminjaman tidak valid"));
    return;
  }

  const validatedData = validateInput(updateLoanSchema, req.body);
  const updateData = cleanObject(validatedData);

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Cek Peminjaman Lama
      const loan = await tx.loan.findUnique({ where: { id: loanId } });
      if (!loan) throw new Error("Peminjaman tidak ditemukan");

      // 2. Logic Tanggal Pengembalian
      if (updateData.returnDate) {
        const returnDateObj = new Date(updateData.returnDate);

        // Validasi: Tidak boleh kembali sebelum pinjam
        if (returnDateObj <= loan.borrowDate) {
          throw new Error(
            "Tanggal pengembalian tidak boleh sebelum tanggal peminjaman"
          );
        }

        // Auto-Status: Jika tanggal diisi, status otomatis RETURNED (kecuali admin paksa status lain)
        if (!updateData.status) {
          updateData.status = "RETURNED";
        }
      }

      // 3. Update Peminjaman
      const updatedLoan = await tx.loan.update({
        where: { id: loanId },
        data: updateData,
        select: {
          id: true,
          borrowDate: true,
          dueDate: true,
          returnDate: true,
          status: true,
          notes: true,
          asset: { select: { name: true, code: true } },
          user: {
            select: {
              email: true,
              profile: { select: { fullName: true } },
            },
          },
        },
      });

      // 4. Update Status Aset (Side Effect)
      // Jika status berubah jadi RETURNED, kembalikan aset jadi AVAILABLE
      // (Hanya jika aset tersebut masih berstatus BORROWED karena loan ini)
      if (updatedLoan.status === "RETURNED" && loan.status !== "RETURNED") {
        await tx.asset.update({
          where: { id: loan.assetId },
          data: { status: "AVAILABLE" },
        });
      }

      return updatedLoan;
    });

    res.json(createSuccessResponse("Peminjaman berhasil diperbarui", result));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

export const deleteLoan = asyncHandler(async (req: Request, res: Response) => {
  const loanId = parseId(req.params.id);
  if (!loanId) {
    res.status(400).json(createErrorResponse("ID Peminjaman tidak valid"));
    return;
  }

  try {
    await prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findUnique({
        where: { id: loanId },
        include: { fine: true },
      });

      if (!loan) throw new Error("Peminjaman tidak ditemukan");

      // 1. Hapus Denda (Jika ada)
      if (loan.fine) {
        await tx.fine.delete({ where: { id: loan.fine.id } });
      }

      // 2. Pulihkan Status Aset
      // Jika peminjaman dihapus saat status masih ONGOING/OVERDUE,
      // aset harus dikembalikan jadi AVAILABLE agar bisa dipinjam lagi.
      if (loan.status === "ONGOING" || loan.status === "OVERDUE") {
        await tx.asset.update({
          where: { id: loan.assetId },
          data: { status: "AVAILABLE" },
        });
      }

      // 3. Hapus Loan
      await tx.loan.delete({ where: { id: loanId } });
    });

    res.json(createSuccessResponse("Peminjaman berhasil dihapus", null));
  } catch (error: any) {
    const statusCode =
      error.message === "Peminjaman tidak ditemukan" ? 404 : 500;
    res.status(statusCode).json(createErrorResponse(error.message));
  }
});
