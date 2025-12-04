import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { MoreHorizontal, Edit, CreditCard, Trash2 } from "lucide-react";
import { useAuthContext } from "@/hooks/useAuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import type { Fine } from "../../types";
import { FineStatus, FineType } from "../../types";

interface FinesTableProps {
  fines: Fine[];
  onEdit?: (fine: Fine) => void;
  onPay?: (fine: Fine) => void;
  onDelete?: (fineId: number) => void;
  isLoading?: boolean;
}

const getStatusBadgeVariant = (status: FineStatus) => {
  switch (status) {
    case FineStatus.PAID:
      return "default";
    case FineStatus.UNPAID:
      return "destructive";
    case FineStatus.WAIVED:
      return "secondary";
    case FineStatus.ESTIMATING:
      return "outline";
    default:
      return "outline";
  }
};

const getStatusLabel = (status: FineStatus) => {
  switch (status) {
    case FineStatus.PAID:
      return "Dibayar";
    case FineStatus.UNPAID:
      return "Belum Dibayar";
    case FineStatus.WAIVED:
      return "Dimaafkan";
    case FineStatus.ESTIMATING:
      return "Estimasi";
    default:
      return status;
  }
};

const getTypeLabel = (type: FineType) => {
  switch (type) {
    case FineType.LATE:
      return "Terlambat";
    case FineType.DAMAGE:
      return "Kerusakan";
    case FineType.LOSS:
      return "Kehilangan";
    default:
      return type;
  }
};

export const FinesTable = ({
  fines,
  onEdit,
  onPay,
  onDelete,
  isLoading = false,
}: FinesTableProps) => {
  const { user } = useAuthContext();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fineToDelete, setFineToDelete] = useState<Fine | null>(null);

  const isAdmin = user?.roles?.includes("ADMIN");

  const handleDeleteClick = (fine: Fine) => {
    setFineToDelete(fine);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (fineToDelete && onDelete) {
      onDelete(fineToDelete.id);
    }
    setDeleteDialogOpen(false);
    setFineToDelete(null);
  };

  if (isLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Skeleton className="h-4 w-12" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-16" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-12" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-16" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-12" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-20" />
            </TableHead>
            {isAdmin && (
              <TableHead className="w-[70px]">
                <Skeleton className="h-4 w-8 ml-auto" />
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <div>
                  <Skeleton className="h-4 w-24 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <Skeleton className="h-4 w-20 mb-1" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-14" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-6 w-20 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              {isAdmin && (
                <TableCell>
                  <Skeleton className="h-8 w-8 ml-auto" />
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (fines.length === 0) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-muted-foreground">Tidak ada data denda</div>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Asset</TableHead>
            <TableHead>Peminjam</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead>Nominal</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Tanggal Dibuat</TableHead>
            {isAdmin && <TableHead className="w-[70px]">Aksi</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {fines.map((fine) => (
            <TableRow key={fine.id}>
              <TableCell>
                <div>
                  <div className="font-medium">{fine.loan?.asset.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {fine.loan?.asset.code}
                  </div>
                </div>
              </TableCell>
              <TableCell>{fine.loan?.user.profile.fullName}</TableCell>
              <TableCell>{getTypeLabel(fine.type)}</TableCell>
              <TableCell>Rp {fine.amount.toLocaleString()}</TableCell>
              <TableCell>
                <Badge variant={getStatusBadgeVariant(fine.status)}>
                  {getStatusLabel(fine.status)}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(fine.createdAt).toLocaleDateString("id-ID")}
              </TableCell>
              {isAdmin && (
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Buka menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onEdit && (
                        <DropdownMenuItem onClick={() => onEdit(fine)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                      )}
                      {onPay && fine.status === FineStatus.UNPAID && (
                        <DropdownMenuItem onClick={() => onPay(fine)}>
                          <CreditCard className="mr-2 h-4 w-4" />
                          Bayar
                        </DropdownMenuItem>
                      )}
                      {onDelete && (
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(fine)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Hapus
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Denda</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus denda{" "}
              <strong>Rp {fineToDelete?.amount.toLocaleString()}</strong> untuk{" "}
              <strong>
                {fineToDelete?.loan?.asset.name} -{" "}
                {fineToDelete?.loan?.user.profile.fullName}
              </strong>
              ? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
