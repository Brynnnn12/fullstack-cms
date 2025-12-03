// --- INTERFACES ---

// Import PaginationMeta dari pagination utils
import type { PaginationMeta } from "./pagination.js";

export interface ApiResponse<T = void> {
  success: boolean;
  message: string;
  // KUNCINYA DISINI: Tanda tanya (?) membuat field ini opsional.
  // Jika tidak ada data, field 'data' tidak akan muncul sama sekali di JSON.
  data?: T;
}

// Paginated Response mewarisi ApiResponse, tapi data pasti Array
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta; // Grouping meta biar rapi
}

export interface ErrorResponse extends ApiResponse<null> {
  // errors bisa string, array of objects, atau null
  errors?: unknown;
}

// --- HELPER FUNCTIONS ---

// Base Helper
export function createApiResponse<T>(
  success: boolean,
  message: string,
  data: T | null
): ApiResponse<T> {
  const response: ApiResponse<T> = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return response;
}

// Success Helper
export function createSuccessResponse<T>(
  message: string,
  data: T
): ApiResponse<T> {
  return createApiResponse(true, message, data);
}

// Paginated Helper (JAUH LEBIH RAPI)
// Kita buang parameter 'success' (karena pasti true)
// Kita grouping meta data
export function createPaginatedResponse<T>(
  message: string,
  data: T[],
  meta: PaginationMeta
): PaginatedResponse<T> {
  return {
    success: true,
    message,
    data,
    meta, // Struktur JSON jadi lebih terkelompok
  };
}

// Error Helper
export function createErrorResponse(
  message: string,
  errors: unknown = null
): ErrorResponse {
  // Kita buat object dasar dulu
  const response: ErrorResponse = {
    success: false,
    message,
    // Perhatikan: Kita TIDAK menulis 'data: null' di sini
  };

  // Hanya tambahkan field 'errors' jika ada isinya (biar JSON bersih)
  if (errors) {
    response.errors = errors;
  }

  return response;
}
