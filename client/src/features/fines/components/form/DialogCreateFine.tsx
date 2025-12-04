import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormCreateFine } from "./FormCreateFine";
import type { CreateFineInput } from "../../types";

interface DialogCreateFineProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateFineInput) => Promise<void>;
  isLoading?: boolean;
  loans?: Array<{
    id: number;
    asset: { name: string; code: string };
    user: { profile: { fullName: string } };
  }>;
  preselectedLoanId?: number;
}

export const DialogCreateFine = ({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  loans = [],
  preselectedLoanId,
}: DialogCreateFineProps) => {
  const selectedLoan = loans.find((loan) => loan.id === preselectedLoanId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Buat Denda Baru</DialogTitle>
          <DialogDescription>
            {selectedLoan
              ? `Buat denda untuk peminjaman ${selectedLoan.asset.name} oleh ${selectedLoan.user.profile.fullName}.`
              : "Buat denda untuk peminjaman yang melanggar aturan."}
          </DialogDescription>
        </DialogHeader>
        <FormCreateFine
          onSubmit={onSubmit}
          isLoading={isLoading}
          loans={loans}
          preselectedLoanId={preselectedLoanId}
        />
      </DialogContent>
    </Dialog>
  );
};
