import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  getLoans,
  deleteLoan,
  updateLoan,
} from "@/features/loans/hooks/useLoan";
import type { Loan, UpdateLoanInput } from "@/features/loans/types";
import { toast } from "react-hot-toast";
import { useAuthContext } from "@/hooks/useAuthContext";
import { Edit, Trash2, DollarSign } from "lucide-react";
import { DialogEditLoan } from "../form/DialogEditLoan";
import { DialogCreateFine } from "@/features/fines/components/form/DialogCreateFine";
import { useFines } from "@/features/fines/hooks/useFines";
import { Skeleton } from "@/components/ui/skeleton";
import type { CreateFineInput } from "@/features/fines/types";

export function LoanHistory() {
  const { user } = useAuthContext();
  const { createFine } = useFines();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [createFineDialogOpen, setCreateFineDialogOpen] = useState(false);
  const [loanToDelete, setLoanToDelete] = useState<Loan | null>(null);
  const [loanToEdit, setLoanToEdit] = useState<Loan | null>(null);
  const [loanToCreateFine, setLoanToCreateFine] = useState<Loan | null>(null);

  // Fetch loans on mount
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const loansResponse = await getLoans({});
        setLoans(loansResponse.data);
      } catch (error) {
        toast.error("Gagal memuat data peminjaman");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchLoans();
  }, []);

  const getStatusBadge = (status: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      ONGOING: "default",
      RETURNED: "secondary",
      OVERDUE: "destructive",
      ISSUE: "outline",
    };

    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  const handleDeleteClick = (loan: Loan) => {
    setLoanToDelete(loan);
    setDeleteDialogOpen(true);
  };

  const handleEditClick = (loan: Loan) => {
    setLoanToEdit(loan);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (data: UpdateLoanInput) => {
    if (!loanToEdit) return;

    try {
      await updateLoan(loanToEdit.id, data);
      toast.success("Peminjaman berhasil diperbarui");

      // Refresh loans list
      const loansResponse = await getLoans({});
      setLoans(loansResponse.data);

      setEditDialogOpen(false);
      setLoanToEdit(null);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Gagal memperbarui peminjaman";
      toast.error(message);
      console.error(error);
    }
  };

  const handleCreateFineClick = (loan: Loan) => {
    setLoanToCreateFine(loan);
    setCreateFineDialogOpen(true);
  };

  const handleCreateFineSubmit = async (data: CreateFineInput) => {
    if (loanToCreateFine) {
      await createFine({
        ...data,
        loanId: loanToCreateFine.id,
      });
      setCreateFineDialogOpen(false);
      setLoanToCreateFine(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!loanToDelete) return;

    try {
      await deleteLoan(loanToDelete.id);
      toast.success("Peminjaman berhasil dihapus");

      // Refresh loans list
      const loansResponse = await getLoans({});
      setLoans(loansResponse.data);

      setDeleteDialogOpen(false);
      setLoanToDelete(null);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Gagal menghapus peminjaman";
      toast.error(message);
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-80 mt-2" />
          </div>

          {/* Table Skeleton */}
          <Card>
            <CardContent className="pt-6">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Skeleton className="h-4 w-16" />
                      </TableHead>
                      <TableHead>
                        <Skeleton className="h-4 w-20" />
                      </TableHead>
                      <TableHead>
                        <Skeleton className="h-4 w-24" />
                      </TableHead>
                      <TableHead>
                        <Skeleton className="h-4 w-24" />
                      </TableHead>
                      <TableHead>
                        <Skeleton className="h-4 w-16" />
                      </TableHead>
                      <TableHead>
                        <Skeleton className="h-4 w-16" />
                      </TableHead>
                      <TableHead className="text-right">
                        <Skeleton className="h-4 w-12 ml-auto" />
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <div>
                            <Skeleton className="h-4 w-32 mb-1" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <Skeleton className="h-4 w-28 mb-1" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-6 w-16 rounded-full" />
                        </TableCell>
                        <TableCell>
                          <Skeleton className="h-4 w-12" />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Skeleton className="h-8 w-8" />
                            <Skeleton className="h-8 w-8" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const isAdmin = user?.roles?.includes("ADMIN");

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Riwayat Peminjaman
          </h1>
          <p className="text-muted-foreground">
            {isAdmin
              ? "Daftar semua peminjaman di sistem"
              : "Daftar peminjaman Anda"}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            {loans.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {isAdmin
                    ? "Belum ada peminjaman di sistem"
                    : "Anda belum pernah meminjam asset"}
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset</TableHead>
                      <TableHead>Peminjam</TableHead>
                      <TableHead>Tanggal Pinjam</TableHead>
                      <TableHead>Tanggal Kembali</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Catatan</TableHead>
                      {isAdmin && (
                        <TableHead className="text-right">Aksi</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{loan.asset.name}</div>
                            <div className="text-sm text-gray-600">
                              Kode: {loan.asset.code}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {loan.user.profile.fullName}
                            </div>
                            <div className="text-sm text-gray-600">
                              {loan.user.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(loan.borrowDate).toLocaleDateString(
                            "id-ID"
                          )}
                        </TableCell>
                        <TableCell>
                          {loan.returnDate
                            ? new Date(loan.returnDate).toLocaleDateString(
                                "id-ID"
                              )
                            : "-"}
                        </TableCell>
                        <TableCell>{getStatusBadge(loan.status)}</TableCell>
                        <TableCell>{loan.notes || "-"}</TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              {loan.status !== "RETURNED" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleCreateFineClick(loan)}
                                  title="Buat Denda"
                                >
                                  <DollarSign className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditClick(loan)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteClick(loan)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Peminjaman</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus peminjaman asset{" "}
              <strong>{loanToDelete?.asset.name}</strong> oleh{" "}
              <strong>{loanToDelete?.user.profile.fullName}</strong>?
              <br />
              <br />
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setLoanToDelete(null)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Loan Dialog */}
      <DialogEditLoan
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        loan={loanToEdit}
        onSubmit={handleEditSubmit}
      />

      {/* Create Fine Dialog */}
      <DialogCreateFine
        open={createFineDialogOpen}
        onOpenChange={setCreateFineDialogOpen}
        onSubmit={handleCreateFineSubmit}
        isLoading={false}
        loans={loanToCreateFine ? [loanToCreateFine] : []}
        preselectedLoanId={loanToCreateFine?.id}
      />
    </div>
  );
}
