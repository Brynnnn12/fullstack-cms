import { useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import api from "@/lib/axios";
import type {
  Fine,
  CreateFineInput,
  UpdateFineInput,
  PayFineInput,
  GetFinesParams,
} from "../types";
import type { PaginatedResponse, ApiResponse } from "@/types/api";

export const useFines = () => {
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentFine, setCurrentFine] = useState<Fine | null>(null);

  // Get all fines with pagination and filters
  const getFines = useCallback(async (params: GetFinesParams = {}) => {
    setLoading(true);
    try {
      const response = await api.get<PaginatedResponse<Fine>>("/fines", {
        params,
      });
      setFines(response.data.data);
      return response.data;
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Gagal mengambil data denda";
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get fine by ID
  const getFineById = useCallback(async (id: number) => {
    setLoading(true);
    try {
      const response = await api.get<ApiResponse<Fine>>(`/fines/${id}`);
      setCurrentFine(response.data.data);
      return response.data.data;
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Gagal mengambil detail denda";
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new fine (Admin only)
  const createFine = useCallback(
    async (data: CreateFineInput) => {
      setLoading(true);
      try {
        const response = await api.post<ApiResponse<Fine>>("/fines", data);
        toast.success("Denda berhasil dibuat");
        // Refresh fines list
        await getFines();
        return response.data.data;
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Gagal membuat denda";
        toast.error(message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [getFines]
  );

  // Update fine details (Admin only)
  const updateFine = useCallback(
    async (id: number, data: UpdateFineInput) => {
      setLoading(true);
      try {
        const response = await api.put<ApiResponse<Fine>>(`/fines/${id}`, data);
        toast.success("Denda berhasil diperbarui");
        // Update current fine if it's the one being edited
        if (currentFine?.id === id) {
          setCurrentFine(response.data.data);
        }
        // Refresh fines list
        await getFines();
        return response.data.data;
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Gagal memperbarui denda";
        toast.error(message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [currentFine, getFines]
  );

  // Pay fine (Admin only)
  const payFine = useCallback(
    async (id: number, data: PayFineInput = {}) => {
      setLoading(true);
      try {
        const response = await api.post<ApiResponse<Fine>>(
          `/fines/${id}/pay`,
          data
        );
        toast.success("Denda berhasil dibayar");
        // Update current fine if it's the one being paid
        if (currentFine?.id === id) {
          setCurrentFine(response.data.data);
        }
        // Refresh fines list
        await getFines();
        return response.data.data;
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Gagal membayar denda";
        toast.error(message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [currentFine, getFines]
  );

  // Delete fine (Admin only)
  const deleteFine = useCallback(
    async (id: number) => {
      setLoading(true);
      try {
        await api.delete(`/fines/${id}`);
        toast.success("Denda berhasil dihapus");
        // Clear current fine if it's the one being deleted
        if (currentFine?.id === id) {
          setCurrentFine(null);
        }
        // Refresh fines list
        await getFines();
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Gagal menghapus denda";
        toast.error(message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [currentFine, getFines]
  );

  return {
    fines,
    loading,
    currentFine,
    getFines,
    getFineById,
    createFine,
    updateFine,
    payFine,
    deleteFine,
  };
};
