import api from "@/lib/axios";
import type { User } from "../types"; // Import tipe User
import type { ApiResponse } from "@/types/api"; // Import wrapper response

// Definisikan hasil data Login (Token + User)
interface LoginResult {
  token: string;
  user: User;
}

// --- LOGIN ---
export const login = async (
  email: string,
  password: string
): Promise<ApiResponse<LoginResult>> => {
  // Beri tahu Axios bahwa balikan server adalah ApiResponse<LoginResult>
  const response = await api.post<ApiResponse<LoginResult>>("/auth/login", {
    email,
    password,
  });

  // Return response.data (Isinya: { success, message, data: { token, user } })
  // Kenapa tidak di-unwrap (.data.data)?
  // Karena di Login Form kita butuh properti 'success' dan 'message' untuk Toast/Alert.
  return response.data;
};

// --- GET PROFILE ---
export const getProfile = async (): Promise<ApiResponse<User>> => {
  const response = await api.get<ApiResponse<User>>("/auth/me");

  // Return wrapper lengkap biar AuthContext bisa cek if (res.success)
  return response.data;
};
