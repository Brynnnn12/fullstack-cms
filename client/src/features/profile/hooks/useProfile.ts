import api from "@/lib/axios";
import type { UpdateUser } from "../types"; // Import tipe input
import type { User } from "../../auth/types"; // Import tipe output User
import type { ApiResponse } from "@/types/api"; // Import wrapper standar

export const updateProfile = async (
  profileData: UpdateUser
): Promise<ApiResponse<User>> => {
  // 1. Gunakan PATCH untuk update parsial
  // 2. Berikan tipe Generic <ApiResponse<User>> biar autocomplete jalan
  const response = await api.patch<ApiResponse<User>>(
    "/profile", // Pastikan endpoint ini sesuai route backend
    profileData
  );

  // 3. Return full data (termasuk success & message)
  // Agar di component bisa muncul Toast: "Profil berhasil diperbarui"
  return response.data;
};
