import api from "@/lib/axios";
import type { Asset, AssetQueryParams } from "../types";
import type { PaginatedResponse, ApiResponse } from "@/types/api";

// Fungsi untuk mengambil daftar aset dengan pagination
export const getAssets = async (
  params?: AssetQueryParams
): Promise<PaginatedResponse<Asset>> => {
  const response = await api.get<PaginatedResponse<Asset>>("/assets", {
    params: params,
  });

  // Validasi response dari backend
  if (response.data.success) {
    return response.data; // Return full object karena butuh 'meta' pagination
  } else {
    throw new Error(response.data.message || "Gagal mengambil data aset");
  }
};

// Fungsi untuk mengambil satu aset berdasarkan ID
export const getAsset = async (assetId: number): Promise<Asset> => {
  const response = await api.get<ApiResponse<Asset>>(`/assets/${assetId}`);

  // UNWRAP: Ambil response.data.data (data asli)
  if (response.data.success && response.data.data) {
    return response.data.data;
  }
  throw new Error(response.data.message || "Gagal mengambil detail aset");
};

// Fungsi untuk membuat aset baru
export const createAsset = async (
  assetData: Partial<Asset>
): Promise<Asset> => {
  const response = await api.post<ApiResponse<Asset>>("/assets", assetData);

  if (response.data.success && response.data.data) {
    return response.data.data;
  }
  throw new Error(response.data.message || "Gagal membuat aset");
};

// Fungsi untuk update aset
export const updateAsset = async (
  assetId: number,
  assetData: Partial<Asset>
): Promise<Asset> => {
  const response = await api.put<ApiResponse<Asset>>(
    `/assets/${assetId}`,
    assetData
  );

  if (response.data.success && response.data.data) {
    return response.data.data;
  }
  throw new Error(response.data.message || "Gagal update aset");
};

// Fungsi untuk menghapus aset
export const deleteAsset = async (assetId: number): Promise<void> => {
  const response = await api.delete<ApiResponse<null>>(`/assets/${assetId}`);

  if (!response.data.success) {
    throw new Error(response.data.message || "Gagal menghapus aset");
  }
};
