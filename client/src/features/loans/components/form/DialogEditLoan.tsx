import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormEditLoan } from "./FormEditLoan";
import type { LoanStatus, UpdateLoanInput } from "../../types";

interface DialogEditLoanProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loan: {
    id: number;
    asset: { name: string; code: string };
    user: { profile: { fullName: string } };
    returnDate?: Date;
    status: LoanStatus;
    notes?: string;
  } | null;
  onSubmit: (data: UpdateLoanInput) => void;
  isLoading?: boolean;
}

export function DialogEditLoan({
  open,
  onOpenChange,
  loan,
  onSubmit,
  isLoading = false,
}: DialogEditLoanProps) {
  if (!loan) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Peminjaman</DialogTitle>
          <DialogDescription>
            Edit detail peminjaman asset <strong>{loan.asset.name}</strong> oleh{" "}
            <strong>{loan.user.profile.fullName}</strong>.
          </DialogDescription>
        </DialogHeader>
        <FormEditLoan
          onSubmit={onSubmit}
          defaultValues={{
            returnDate: loan.returnDate,
            status: loan.status,
            notes: loan.notes,
          }}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
