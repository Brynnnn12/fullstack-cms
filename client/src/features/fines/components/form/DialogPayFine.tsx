import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormPayFine } from "./FormPayFine";
import type { PayFineInput, Fine } from "../../types";

interface DialogPayFineProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PayFineInput) => Promise<void>;
  fine?: Fine | null;
  isLoading?: boolean;
}

export const DialogPayFine = ({
  open,
  onOpenChange,
  onSubmit,
  fine,
  isLoading = false,
}: DialogPayFineProps) => {
  if (!fine) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Bayar Denda</DialogTitle>
          <DialogDescription>
            Bayar denda sebesar{" "}
            <strong>Rp {fine.amount.toLocaleString()}</strong> untuk{" "}
            <strong>
              {fine.loan?.asset.name} - {fine.loan?.user.profile.fullName}
            </strong>
            .
          </DialogDescription>
        </DialogHeader>
        <FormPayFine onSubmit={onSubmit} isLoading={isLoading} />
      </DialogContent>
    </Dialog>
  );
};
