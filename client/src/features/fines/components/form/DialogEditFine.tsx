import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormEditFine } from "./FormEditFine";
import type { UpdateFineInput, Fine } from "../../types";

interface DialogEditFineProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UpdateFineInput) => Promise<void>;
  fine?: Fine | null;
  isLoading?: boolean;
}

export const DialogEditFine = ({
  open,
  onOpenChange,
  onSubmit,
  fine,
  isLoading = false,
}: DialogEditFineProps) => {
  if (!fine) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Denda</DialogTitle>
          <DialogDescription>
            Edit detail denda untuk{" "}
            <strong>
              {fine.loan?.asset.name} - {fine.loan?.user.profile.fullName}
            </strong>
            .
          </DialogDescription>
        </DialogHeader>
        <FormEditFine
          onSubmit={onSubmit}
          defaultValues={{
            amount: fine.amount,
            type: fine.type,
            description: fine.description,
          }}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
};
