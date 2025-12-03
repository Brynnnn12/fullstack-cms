import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import { validateInput } from "../utils/validation.js";
import {
  createFineSchema,
  updateFineDetailsSchema,
  payFineSchema,
  updateFineSchema,
} from "../dtos/fine.validate.js";
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginatedResponse,
} from "../utils/apiResponse.js";
import { getPaginationParams, getPaginationMeta } from "../utils/pagination.js";
import { parseId, cleanObject, mapUndefinedToNull } from "../utils/helpers.js";
import { FineStatus } from "../../generated/prisma/enums.js";

export const getFines = asyncHandler(async (req: Request, res: Response) => {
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

  // Jika bukan ADMIN, filter hanya fines dari loans milik user sendiri
  if (!userRoles.includes("ADMIN")) {
    whereClause.loan = {
      userId: userId,
    };
  }

  const [fines, totalItems] = await Promise.all([
    prisma.fine.findMany({
      where: whereClause,
      skip,
      take: itemsPerPage,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        amount: true,
        type: true,
        status: true,
        description: true,
        paidAt: true,
        loan: {
          select: {
            asset: {
              select: {
                name: true,
                code: true,
              },
            },
            user: {
              select: {
                profile: {
                  select: {
                    fullName: true,
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.fine.count({ where: whereClause }),
  ]);

  const paginationMeta = getPaginationMeta(
    totalItems,
    currentPage,
    itemsPerPage
  );

  res.json(
    createPaginatedResponse(
      "Data denda berhasil diambil",
      fines,
      paginationMeta
    )
  );
});

export const getFineById = asyncHandler(async (req: Request, res: Response) => {
  const fineId = parseId(req.params.id);
  if (!fineId) {
    res.status(400).json(createErrorResponse("ID Denda tidak valid"));
    return;
  }

  const fine = await prisma.fine.findUnique({
    where: { id: fineId },
    select: {
      id: true,
      amount: true,
      type: true,
      status: true,
      description: true,
      paidAt: true,
      loan: {
        select: {
          id: true,
          asset: {
            select: {
              name: true,
              code: true,
            },
          },
          user: {
            select: {
              email: true,
              profile: {
                select: {
                  fullName: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!fine) {
    res.status(404).json(createErrorResponse("Denda tidak ditemukan"));
    return;
  }

  res.json(createSuccessResponse("Detail denda berhasil diambil", fine));
});

export const createFine = asyncHandler(async (req: Request, res: Response) => {
  const validatedData = validateInput(createFineSchema, req.body);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findUnique({
        where: { id: validatedData.loanId },
        include: {
          fine: true,
          asset: true,
        },
      });

      if (!loan) throw new Error("Peminjaman tidak ditemukan");
      if (loan.fine) throw new Error("Peminjaman ini sudah memiliki denda");
      if (loan.status === "RETURNED") {
        throw new Error(
          "Tidak bisa menambahkan denda pada peminjaman yang sudah dikembalikan"
        );
      }

      let finalAmount = validatedData.amount;
      let finalStatus: string = FineStatus.UNPAID; // Default

      // LOGIC BARU:
      // Jika user tidak isi amount, dan tipenya DAMAGE (Rusak),
      // berarti Admin belum tau harganya (masih estimasi).
      if (finalAmount === undefined || finalAmount === null) {
        if (validatedData.type === "LOSS") {
          // Kalau HILANG, otomatis harga full asset
          finalAmount = loan.asset.price;
        } else {
          // Kalau RUSAK, set 0 dulu dan status ESTIMATING
          finalAmount = 0;
          finalStatus = FineStatus.ESTIMATING;
        }
      }

      // 3. Buat Denda
      const fine = await tx.fine.create({
        data: {
          loanId: validatedData.loanId,
          type: validatedData.type,
          description: validatedData.description || null,
          // OTOMATISASI DISINI:
          amount: finalAmount,
          status: finalStatus as any, // Cast to enum
        },
        select: {
          id: true,
          loanId: true,
          amount: true,
          type: true,
          status: true,
          description: true,
          paidAt: true,
          loan: {
            select: {
              id: true,
              asset: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              user: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      fullName: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      // 3. Update Status Loan jadi ISSUE (Masalah)
      await tx.loan.update({
        where: { id: validatedData.loanId },
        data: { status: "ISSUE" },
      });

      // 4. Update Status Asset berdasarkan tipe denda
      let newAssetStatus: string;
      if (validatedData.type === "DAMAGE") {
        newAssetStatus = "MAINTENANCE";
      } else if (validatedData.type === "LOSS") {
        newAssetStatus = "LOST";
      } else {
        // Untuk LATE fee, asset status tetap sama
        newAssetStatus = loan.asset?.status || "AVAILABLE";
      }

      if (newAssetStatus !== loan.asset?.status) {
        await tx.asset.update({
          where: { id: loan.assetId },
          data: { status: newAssetStatus as any },
        });
      }

      return fine;
    });

    res
      .status(201)
      .json(createSuccessResponse("Denda berhasil dibuat otomatis", result));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

// ==========================================
//  FITUR SPESIFIK (CLEAN & TASK BASED)
// ==========================================

export const updateFineDetails = asyncHandler(
  async (req: Request, res: Response) => {
    const fineId = parseId(req.params.id);
    if (!fineId) {
      res.status(400).json(createErrorResponse("ID Denda tidak valid"));
      return;
    }

    const validatedData = validateInput(updateFineDetailsSchema, req.body);
    const updateData = cleanObject(validatedData);

    const existingFine = await prisma.fine.findUnique({
      where: { id: fineId },
    });
    if (!existingFine) {
      res.status(404).json(createErrorResponse("Denda tidak ditemukan"));
      return;
    }

    if (
      (existingFine.status as any) === FineStatus.ESTIMATING &&
      updateData.amount &&
      updateData.amount > 0
    ) {
      updateData.status = FineStatus.UNPAID;
    }

    const fine = await prisma.fine.update({
      where: { id: fineId },
      data: updateData,
      select: {
        id: true,
        loanId: true,
        amount: true,
        type: true,
        status: true,
        description: true,
        paidAt: true,
      },
    });

    res.json(createSuccessResponse("Informasi denda diperbarui", fine));
  }
);

export const payFine = asyncHandler(async (req: Request, res: Response) => {
  const fineId = parseId(req.params.id);
  if (!fineId) {
    res.status(400).json(createErrorResponse("ID Denda tidak valid"));
    return;
  }

  const { paidAt } = validateInput(payFineSchema, req.body);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const fine = await tx.fine.findUnique({
        where: { id: fineId },
        include: { loan: true },
      });

      if (!fine) throw new Error("Denda tidak ditemukan");
      if ((fine.status as any) === FineStatus.PAID)
        throw new Error("Denda ini sudah lunas sebelumnya");
      if ((fine.status as any) === FineStatus.WAIVED)
        throw new Error("Denda ini sudah diputihkan");

      // A. Update Status Denda
      const updatedFine = await tx.fine.update({
        where: { id: fineId },
        data: {
          status: FineStatus.PAID,
          paidAt: paidAt || new Date(), // Default NOW
        },
        select: {
          id: true,
          loanId: true,
          amount: true,
          type: true,
          status: true,
          description: true,
          paidAt: true,
        },
      });

      // B. Pulihkan Status Asset (Side Effect)
      await resolveAssetStatus(tx, fine.loan.assetId, fine.type);

      return updatedFine;
    });

    res.json(
      createSuccessResponse("Pembayaran denda berhasil dicatat", result)
    );
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

export const waiveFine = asyncHandler(async (req: Request, res: Response) => {
  const fineId = parseId(req.params.id);
  if (!fineId) {
    res.status(400).json(createErrorResponse("ID Denda tidak valid"));
    return;
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const fine = await tx.fine.findUnique({
        where: { id: fineId },
        include: { loan: true },
      });

      if (!fine) throw new Error("Denda tidak ditemukan");
      if ((fine.status as any) === FineStatus.PAID)
        throw new Error("Tidak bisa memutihkan denda yang sudah lunas");

      // A. Update Status Denda
      const updatedFine = await tx.fine.update({
        where: { id: fineId },
        data: {
          status: FineStatus.WAIVED,
          amount: 0, // Kalau diputihkan, nominal jadi 0 biar rapi di laporan
          description: (fine.description || "") + " [DIPUTIHKAN]",
        },
        select: {
          id: true,
          loanId: true,
          amount: true,
          type: true,
          status: true,
          description: true,
          paidAt: true,
        },
      });

      // B. Pulihkan Status Asset (Side Effect)
      await resolveAssetStatus(tx, fine.loan.assetId, fine.type);

      return updatedFine;
    });

    res.json(createSuccessResponse("Denda berhasil diputihkan", result));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

export const updateFine = asyncHandler(async (req: Request, res: Response) => {
  const fineId = parseId(req.params.id);
  if (!fineId) {
    res.status(400).json(createErrorResponse("ID Denda tidak valid"));
    return;
  }

  const validatedData = validateInput(updateFineSchema, req.body);
  const updateData = cleanObject(validatedData);

  // Cek eksistensi
  const exists = await prisma.fine.findUnique({
    where: { id: fineId },
    include: { loan: { include: { asset: true } } },
  });
  if (!exists) {
    res.status(404).json(createErrorResponse("Denda tidak ditemukan"));
    return;
  }

  // LOGIC PINTAR:
  // Jika status sebelumnya ESTIMATING, dan sekarang Admin input amount > 0,
  // Otomatis ubah status jadi UNPAID (Siap ditagih).
  if (
    (exists.status as any) === "ESTIMATING" &&
    updateData.amount &&
    updateData.amount > 0
  ) {
    // Tapi kalau admin secara eksplisit kirim status lain, pakai status kiriman admin
    if (!updateData.status) {
      updateData.status = "UNPAID";
    }
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Update denda
      const fine = await tx.fine.update({
        where: { id: fineId },
        data: updateData,
        select: {
          id: true,
          loanId: true,
          amount: true,
          type: true,
          status: true,
          description: true,
          paidAt: true,
          loan: {
            select: {
              id: true,
              asset: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              user: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      fullName: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      // Jika status denda berubah menjadi PAID atau WAIVED, dan tipe DAMAGE/LOSS,
      // kembalikan status asset ke AVAILABLE
      if (
        (updateData.status === "PAID" || updateData.status === "WAIVED") &&
        (exists.type === "DAMAGE" || exists.type === "LOSS")
      ) {
        await tx.asset.update({
          where: { id: exists.loan.assetId },
          data: { status: "AVAILABLE" },
        });
      }

      return fine;
    });

    res.json(createSuccessResponse("Denda berhasil diperbarui", result));
  } catch (error: any) {
    res.status(400).json(createErrorResponse(error.message));
  }
});

export const deleteFine = asyncHandler(async (req: Request, res: Response) => {
  const fineId = parseId(req.params.id);
  if (!fineId) {
    res.status(400).json(createErrorResponse("ID Denda tidak valid"));
    return;
  }

  try {
    await prisma.$transaction(async (tx) => {
      const fine = await tx.fine.findUnique({
        where: { id: fineId },
        include: { loan: { include: { asset: true } } },
      });

      if (!fine) throw new Error("Denda tidak ditemukan");

      // 1. Hapus Denda
      await tx.fine.delete({ where: { id: fineId } });

      // 2. Kembalikan status Loan
      // Jika loan sudah ada returnDate, berarti statusnya 'RETURNED', kalau belum berarti 'OVERDUE' (atau ONGOING, tergantung logika bisnis)
      // Asumsi: Jika denda dihapus, status kembali normal (OVERDUE jika telat, atau RETURNED jika sudah balik)
      const newStatus = fine.loan.returnDate ? "RETURNED" : "OVERDUE";

      await tx.loan.update({
        where: { id: fine.loanId },
        data: { status: newStatus },
      });

      // 3. Kembalikan status Asset jika denda DAMAGE/LOSS
      if (
        (fine.type === "DAMAGE" || fine.type === "LOSS") &&
        (fine.loan.asset.status === "MAINTENANCE" ||
          fine.loan.asset.status === "LOST")
      ) {
        await tx.asset.update({
          where: { id: fine.loan.assetId },
          data: { status: "AVAILABLE" },
        });
      }
    });

    res.json(createSuccessResponse("Denda berhasil dihapus", null));
  } catch (error: any) {
    const statusCode = error.message === "Denda tidak ditemukan" ? 404 : 500;
    res.status(statusCode).json(createErrorResponse(error.message));
  }
});

// ==========================================
//  PRIVATE HELPER (DRY Logic)
// ==========================================

/**
 * Helper untuk mengembalikan status aset jadi AVAILABLE
 * jika denda DAMAGE atau LOSS sudah selesai (Paid/Waived).
 */
const resolveAssetStatus = async (tx: any, assetId: number, type: string) => {
  if (type === "DAMAGE" || type === "LOSS") {
    await tx.asset.update({
      where: { id: assetId },
      data: { status: "AVAILABLE" },
    });
  }
};
