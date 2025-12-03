import api from "@/lib/axios";

export interface DashboardStats {
  totalAssets: number;
  borrowedAssets: number;
  monthlyLoans: number;
  loanTrend: Array<{ month: string; peminjaman: number }>;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get("/dashboard/stats");
  return response.data;
};
