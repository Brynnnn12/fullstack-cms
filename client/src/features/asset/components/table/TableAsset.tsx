import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DialogAsset } from "../form/DialogAsset";
import {
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset,
} from "../../hooks/useAsset";
import type { Asset } from "../../types";
import { toast } from "react-hot-toast";

export function TableAsset() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);

  // Fetch assets on mount
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await getAssets();
        setAssets(response.data);
      } catch (error) {
        toast.error("Failed to load assets");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const handleSubmit = async (data: {
    name: string;
    code: string;
    price: number;
  }) => {
    try {
      if (editingAsset) {
        // Update existing asset
        const updatedAsset = await updateAsset(editingAsset.id, data);
        setAssets((prev) =>
          prev.map((asset) =>
            asset.id === editingAsset.id ? updatedAsset : asset
          )
        );
        toast.success("Asset updated successfully");
      } else {
        // Create new asset
        const newAsset = await createAsset(data);
        setAssets((prev) => [...prev, newAsset]);
        toast.success("Asset created successfully");
      }
      setEditingAsset(null);
      setDialogOpen(false);
    } catch (error) {
      toast.error("Failed to save asset");
      console.error(error);
    }
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingAsset(null);
    setDialogOpen(true);
  };

  const handleDelete = (asset: Asset) => {
    setAssetToDelete(asset);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return;

    try {
      await deleteAsset(assetToDelete.id);
      setAssets((prev) =>
        prev.filter((asset) => asset.id !== assetToDelete.id)
      );
      toast.success("Asset deleted successfully");
      setDeleteDialogOpen(false);
      setAssetToDelete(null);
    } catch (error) {
      toast.error("Failed to delete asset");
      console.error(error);
    }
  };

  if (loading) {
    return <div>Loading assets...</div>;
  }

  return (
    <>
      <div className="flex justify-between">
        <h2 className="text-lg font-medium">Assets</h2>
        <DialogAsset
          trigger={<Button onClick={handleAdd}>Add Asset</Button>}
          onSubmit={handleSubmit}
          defaultValues={
            editingAsset
              ? {
                  name: editingAsset.name,
                  code: editingAsset.code,
                  price: editingAsset.price,
                }
              : undefined
          }
          isEditing={!!editingAsset}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.map((asset) => (
            <TableRow key={asset.id}>
              <TableCell>{asset.name}</TableCell>
              <TableCell>{asset.code}</TableCell>
              <TableCell>${asset.price}</TableCell>
              <TableCell>{asset.status}</TableCell>
              <TableCell>
                {new Date(asset.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(asset)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(asset)}
                  >
                    Delete
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Asset</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{assetToDelete?.name}"? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
