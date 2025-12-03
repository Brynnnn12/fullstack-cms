export type AssetStatus =
  | "AVAILABLE"
  | "BORROWED"
  | "MAINTENANCE"
  | "LOST"
  | "BROKEN";

export interface Asset {
  id: number;
  name: string;
  code: string;
  price: number;
  status: AssetStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAssetInput {
  name: string;
  code: string;
  price: number;
  status?: AssetStatus;
}

export interface UpdateAssetInput {
  name?: string;
  code?: string;
  price?: number;
  status?: AssetStatus;
}

// Type untuk Query Parameters (Filter)
export interface AssetQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Interface khusus untuk filter yang lebih spesifik
export interface FilterAset {
  nama?: string;
  kode?: string;
  status?: string;
  hargaMin?: number;
  hargaMax?: number;
}
