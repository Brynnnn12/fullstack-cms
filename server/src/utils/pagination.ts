export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Mengubah query params (string/undefined) menjadi angka yang valid untuk Prisma.
 * Termasuk proteksi limit agar user tidak me-request 1 juta data sekaligus.
 */
export function getPaginationParams(
  page?: string | number, // Bisa undefined dari req.query
  limit?: string | number
): PaginationParams {
  // 1. Parsing & Default Value
  // Jika undefined/null/string kosong, kembali ke default (1 atau 10)
  const pageNumber = page ? parseInt(page.toString(), 10) : 1;
  const limitNumber = limit ? parseInt(limit.toString(), 10) : 10;

  // 2. Validasi & Safety (Clamping)
  const parsedPage = Math.max(1, isNaN(pageNumber) ? 1 : pageNumber);
  const parsedLimit = Math.min(
    100, // Max limit 100 (Security Best Practice)
    Math.max(1, isNaN(limitNumber) ? 10 : limitNumber)
  );

  // 3. Hitung Skip untuk Prisma
  const skip = (parsedPage - 1) * parsedLimit;

  return {
    page: parsedPage,
    limit: parsedLimit,
    skip,
  };
}

export function getPaginationMeta(
  totalItems: number,
  currentPage: number,
  limit: number
): PaginationMeta {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    currentPage,
    totalPages,
    totalItems,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
}

export function createPaginatedData<T>(
  data: T[],
  totalItems: number,
  params: PaginationParams
): { data: T[]; meta: PaginationMeta } {
  const meta = getPaginationMeta(totalItems, params.page, params.limit);

  return {
    data,
    meta,
  };
}
