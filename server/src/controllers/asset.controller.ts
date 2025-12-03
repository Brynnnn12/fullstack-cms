import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import { validateInput } from "../utils/validation.js";
import {
  createAssetSchema,
  updateAssetSchema,
} from "../dtos/asset.validate.js";
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginatedResponse,
} from "../utils/apiResponse.js";
import { getPaginationParams, getPaginationMeta } from "../utils/pagination.js";
import { parseId, cleanObject, mapUndefinedToNull } from "../utils/helpers.js";

export const getAssets = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, search, status } = req.query as {
    page?: string;
    limit?: string;
    search?: string;
    status?: string;
  };

  const {
    page: currentPage,
    limit: itemsPerPage,
    skip,
  } = getPaginationParams(page, limit);

  const whereClause: any = {};

  if (search) {
    whereClause.OR = [
      { name: { contains: search } },
      { code: { contains: search } },
    ];
  }

  if (status) {
    whereClause.status = status;
  }

  const [assets, totalItems] = await Promise.all([
    prisma.asset.findMany({
      where: whereClause,
      skip,
      take: itemsPerPage,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        code: true,
        price: true,
        status: true,
      },
    }),
    prisma.asset.count({ where: whereClause }),
  ]);

  const paginationMeta = getPaginationMeta(
    totalItems,
    currentPage,
    itemsPerPage
  );

  res.json(
    createPaginatedResponse(
      "Data aset berhasil diambil",
      assets,
      paginationMeta
    )
  );
});

export const getAssetById = asyncHandler(
  async (req: Request, res: Response) => {
    const assetId = parseId(req.params.id);
    if (!assetId) {
      res.status(400).json(createErrorResponse("ID Aset tidak valid"));
      return;
    }

    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      select: {
        id: true,
        name: true,
        code: true,
        price: true,
        status: true,
        // Optional: Tampilkan history peminjaman terakhir aset ini
        loans: {
          take: 5,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            borrowDate: true,
            status: true,
            user: { select: { profile: { select: { fullName: true } } } },
          },
        },
      },
    });

    if (!asset) {
      res.status(404).json(createErrorResponse("Aset tidak ditemukan"));
      return;
    }

    res.json(createSuccessResponse("Detail aset berhasil diambil", asset));
  }
);

export const createAsset = asyncHandler(async (req: Request, res: Response) => {
  const validatedData = validateInput(createAssetSchema, req.body);

  // 1. Cek Duplikasi Kode
  const codeExists = await prisma.asset.findUnique({
    where: { code: validatedData.code },
  });

  if (codeExists) {
    res
      .status(400)
      .json(createErrorResponse("Kode aset (Code/SKU) sudah digunakan"));
    return;
  }

  // 2. Buat Aset
  const asset = await prisma.asset.create({
    data: mapUndefinedToNull(validatedData),
    select: {
      id: true,
      name: true,
      code: true,
      price: true,
      status: true,
    },
  });

  res.status(201).json(createSuccessResponse("Aset berhasil dibuat", asset));
});

export const updateAsset = asyncHandler(async (req: Request, res: Response) => {
  const assetId = parseId(req.params.id);
  if (!assetId) {
    res.status(400).json(createErrorResponse("ID Aset tidak valid"));
    return;
  }

  const validatedData = validateInput(updateAssetSchema, req.body);
  const updateData = cleanObject(validatedData); // DRY: Bersihkan undefined otomatis

  // 1. Cek eksistensi aset
  const exists = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!exists) {
    res.status(404).json(createErrorResponse("Aset tidak ditemukan"));
    return;
  }

  // 2. VALIDASI KHUSUS: Cek Duplikasi Kode saat Update
  // Logic: Kalau user mau ganti kode, pastikan kode baru belum dipake orang lain
  if (updateData.code && updateData.code !== exists.code) {
    const codeDuplicate = await prisma.asset.findFirst({
      where: {
        code: updateData.code,
        id: { not: assetId }, // Cari aset LAIN yang punya kode sama
      },
    });

    if (codeDuplicate) {
      res
        .status(400)
        .json(
          createErrorResponse("Kode aset sudah digunakan oleh barang lain")
        );
      return;
    }
  }

  // 3. Update
  const asset = await prisma.asset.update({
    where: { id: assetId },
    data: updateData,
    select: {
      id: true,
      name: true,
      code: true,
      price: true,
      status: true,
    },
  });

  res.json(createSuccessResponse("Aset berhasil diperbarui", asset));
});

export const deleteAsset = asyncHandler(async (req: Request, res: Response) => {
  const assetId = parseId(req.params.id);
  if (!assetId) {
    res.status(400).json(createErrorResponse("ID Aset tidak valid"));
    return;
  }

  // 1. Cek Ketergantungan Data
  // Kita cek apakah aset ini sedang dipinjam (ONGOING) atau punya masalah (ISSUE)
  const asset = await prisma.asset.findUnique({
    where: { id: assetId },
    include: {
      loans: {
        where: {
          status: { in: ["ONGOING", "OVERDUE", "ISSUE"] }, // Cek status aktif
        },
      },
    },
  });

  if (!asset) {
    res.status(404).json(createErrorResponse("Aset tidak ditemukan"));
    return;
  }

  // 2. Validasi Bisnis
  if (asset.loans.length > 0) {
    res
      .status(400)
      .json(
        createErrorResponse("Gagal hapus: Aset sedang dipinjam atau bermasalah")
      );
    return;
  }

  // 3. Hapus (Safe Delete)
  // Karena mungkin ada history loan yang sudah RETURNED, biasanya kita tidak hard delete.
  // Tapi untuk tutorial ini hard delete oke, selama relasi di DB mendukung (Cascade)
  // atau kita biarkan error jika ada history lama (Foreign Key Constraint).

  try {
    await prisma.asset.delete({ where: { id: assetId } });
    res.json(createSuccessResponse("Aset berhasil dihapus", null));
  } catch (error) {
    // Menangani error jika ada history loan lama (Foreign Key)
    res
      .status(400)
      .json(
        createErrorResponse(
          "Gagal hapus: Aset memiliki riwayat peminjaman. Arsipkan saja (Soft Delete) atau hapus riwayatnya dulu."
        )
      );
  }
});
