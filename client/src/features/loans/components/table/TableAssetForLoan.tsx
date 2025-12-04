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
import { Badge } from "@/components/ui/badge";
import { DialogLoan } from "../form/DialogLoan";
import { getAssets } from "../../../asset/hooks/useAsset";
import { createLoan } from "../../hooks/useLoan";
import type { Asset } from "../../../asset/types";
import type { CreateLoanInput } from "../../types";
import { toast } from "react-hot-toast";

export function TableAssetForLoan() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch available assets on mount
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        // Get all assets with status filter for available ones
        const response = await getAssets({ status: "AVAILABLE" });
        setAssets(response.data);
      } catch (error) {
        toast.error("Gagal memuat data asset");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const handleLoanClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setDialogOpen(true);
  };

  const handleLoanSubmit = async (data: CreateLoanInput) => {
    if (!selectedAsset) return;

    setIsSubmitting(true);
    try {
      await createLoan(data);
      toast.success(`Berhasil meminjam asset ${selectedAsset.name}`);

      // Refresh asset list to update availability
      const response = await getAssets({ status: "AVAILABLE" });
      setAssets(response.data);

      // Close dialog
      setDialogOpen(false);
      setSelectedAsset(null);
    } catch (error: any) {
      toast.error(error.message || "Gagal meminjam asset");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedAsset(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Memuat data asset...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Asset</TableHead>
              <TableHead>Kode</TableHead>
              <TableHead>Harga</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="text-gray-500">
                    <p>Tidak ada asset yang tersedia untuk dipinjam</p>
                    <p className="text-sm">
                      Semua asset sedang dipinjam atau dalam maintenance
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              assets.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.name}</TableCell>
                  <TableCell>{asset.code}</TableCell>
                  <TableCell>Rp {asset.price.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800"
                    >
                      {asset.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      onClick={() => handleLoanClick(asset)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Pinjam
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selectedAsset && (
        <DialogLoan
          open={dialogOpen}
          onOpenChange={handleDialogClose}
          assetId={selectedAsset.id}
          assetName={selectedAsset.name}
          assetCode={selectedAsset.code}
          onSubmit={handleLoanSubmit}
          isLoading={isSubmitting}
        />
      )}
    </>
  );
}
