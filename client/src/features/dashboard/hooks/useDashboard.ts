import { useState, useEffect } from "react";
import api from "@/lib/axios";

export interface DashboardStats {
  totalAssets: {
    value: number;
    change: string;
    changeDesc: string;
  };
  borrowedAssets: {
    value: number;
    percentage: number;
    percentageDesc: string;
  };
  loansThisMonth: {
    value: number;
    change: string;
    changeDesc: string;
  };
  monthlyTrends: Array<{
    month: string;
    peminjaman: number;
  }>;
}

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const response = await api.get("/dashboard/stats");
        setStats(response.data.data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
        setError("Gagal memuat data dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  return { stats, loading, error };
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get("/dashboard/stats");
  return response.data;
};
