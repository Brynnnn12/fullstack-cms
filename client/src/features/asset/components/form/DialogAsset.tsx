import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormAsset } from "./FormAsset";

interface AssetData {
  name: string;
  code: string;
  price: number;
}

interface DialogAssetProps {
  trigger: React.ReactNode;
  onSubmit: (data: AssetData) => void;
  defaultValues?: Partial<AssetData>;
  isEditing?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DialogAsset({
  trigger,
  onSubmit,
  defaultValues,
  isEditing = false,
  open,
  onOpenChange,
}: DialogAssetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Asset" : "Add Asset"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the asset details."
              : "Fill in the details to add a new asset."}
          </DialogDescription>
        </DialogHeader>
        <FormAsset onSubmit={onSubmit} defaultValues={defaultValues} />
      </DialogContent>
    </Dialog>
  );
}
