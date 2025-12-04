import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormLoan } from "./FormLoan";
import type { CreateLoanInput } from "../../types";

interface DialogLoanProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assetId: number;
  assetName: string;
  assetCode: string;
  onSubmit: (data: CreateLoanInput) => void;
  isLoading?: boolean;
}

export function DialogLoan({
  open,
  onOpenChange,
  assetId,
  assetName,
  assetCode,
  onSubmit,
  isLoading = false,
}: DialogLoanProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Pinjam Asset</DialogTitle>
          <DialogDescription>
            Isi detail peminjaman untuk asset yang dipilih.
          </DialogDescription>
        </DialogHeader>
        <FormLoan
          onSubmit={onSubmit}
          assetId={assetId}
          assetName={assetName}
          assetCode={assetCode}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
