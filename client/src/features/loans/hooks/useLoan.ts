import { type ApiResponse, type PaginatedResponse } from "@/types/api";
import type {
  Loan,
  LoanQueryParams,
  UpdateLoanInput,
  CreateLoanInput,
} from "../types";
import api from "@/lib/axios";

export const getLoans = async (params: LoanQueryParams) => {
  const response = await api.get<PaginatedResponse<Loan>>("/loans", { params });
  if (response.data.success) {
    return response.data;
  } else {
    throw new Error(response.data.message || "Gagal mengambil data pinjaman");
  }
};

export const createLoan = async (data: CreateLoanInput) => {
  const response = await api.post<ApiResponse<Loan>>("/loans", data);
  if (response.data.success && response.data.data) {
    return response.data.data;
  } else {
    throw new Error(response.data.message || "Gagal membuat pinjaman");
  }
};
export const updateLoan = async (
  id: number,
  data: Partial<UpdateLoanInput>
) => {
  const response = await api.put<ApiResponse<Loan>>(`/loans/${id}`, data);
  if (response.data.success && response.data.data) {
    return response.data.data;
  } else {
    throw new Error(response.data.message || "Gagal memperbarui pinjaman");
  }
};

export const deleteLoan = async (id: number): Promise<void> => {
  const response = await api.delete(`/loans/${id}`);
  if (!response.data.success) {
    throw new Error("Gagal menghapus pinjaman");
  }
};

export const getLoanById = async (id: number): Promise<Loan> => {
  const response = await api.get<ApiResponse<Loan>>(`/loans/${id}`);
  if (response.data.success && response.data.data) {
    return response.data.data;
  } else {
    throw new Error("Gagal mengambil data pinjaman");
  }
};
