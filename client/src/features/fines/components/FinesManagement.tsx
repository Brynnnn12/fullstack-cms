import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useFines } from "../hooks/useFines";
import { FinesTable } from "./table/FinesTable";
import { DialogEditFine } from "./form/DialogEditFine";
import { DialogPayFine } from "./form/DialogPayFine";
import type { Fine, UpdateFineInput, PayFineInput } from "../types";

export const FinesManagement = () => {
  const { user } = useAuthContext();
  const { fines, loading, getFines, updateFine, payFine, deleteFine } =
    useFines();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [selectedFine, setSelectedFine] = useState<Fine | null>(null);

  const isAdmin = user?.roles?.includes("ADMIN");

  // Load fines on component mount
  useEffect(() => {
    getFines();
  }, [getFines]);

  const handleEditFine = (fine: Fine) => {
    setSelectedFine(fine);
    setEditDialogOpen(true);
  };

  const handleUpdateFine = async (data: UpdateFineInput) => {
    if (selectedFine) {
      await updateFine(selectedFine.id, data);
      setEditDialogOpen(false);
      setSelectedFine(null);
    }
  };

  const handlePayFine = (fine: Fine) => {
    setSelectedFine(fine);
    setPayDialogOpen(true);
  };

  const handlePayFineSubmit = async (data: PayFineInput) => {
    if (selectedFine) {
      await payFine(selectedFine.id, data);
      setPayDialogOpen(false);
      setSelectedFine(null);
    }
  };

  const handleDeleteFine = async (fineId: number) => {
    await deleteFine(fineId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manajemen Denda</h1>
          <p className="text-muted-foreground">
            Kelola denda peminjaman asset dalam sistem
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Denda</CardTitle>
          <CardDescription>
            {isAdmin
              ? "Kelola semua denda dalam sistem"
              : "Lihat denda peminjaman Anda"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FinesTable
            fines={fines}
            onEdit={isAdmin ? handleEditFine : undefined}
            onPay={isAdmin ? handlePayFine : undefined}
            onDelete={isAdmin ? handleDeleteFine : undefined}
            isLoading={loading}
          />
        </CardContent>
      </Card>

      {/* Dialogs */}
      <DialogEditFine
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSubmit={handleUpdateFine}
        fine={selectedFine}
        isLoading={loading}
      />

      <DialogPayFine
        open={payDialogOpen}
        onOpenChange={setPayDialogOpen}
        onSubmit={handlePayFineSubmit}
        fine={selectedFine}
        isLoading={loading}
      />
    </div>
  );
};
