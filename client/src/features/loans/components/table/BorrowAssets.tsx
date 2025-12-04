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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DialogLoan } from "../form/DialogLoan";
import { createLoan } from "@/features/loans/hooks/useLoan";
import { getAssets } from "@/features/asset/hooks/useAsset";
import type { CreateLoanInput } from "@/features/loans/types";
import type { Asset } from "@/features/asset/types";
import { toast } from "react-hot-toast";

export function BorrowAssets() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch available assets on mount
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const assetsResponse = await getAssets({ status: "AVAILABLE" });
        setAssets(assetsResponse.data);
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

      // Refresh available assets
      const assetsResponse = await getAssets({ status: "AVAILABLE" });
      setAssets(assetsResponse.data);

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
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pinjam Asset</h1>
          <p className="text-muted-foreground">
            Pilih asset yang ingin dipinjam dari daftar asset yang tersedia.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Asset Tersedia</CardTitle>
            <p className="text-sm text-muted-foreground">
              Klik tombol "Pinjam" pada asset yang ingin Anda pinjam.
            </p>
          </CardHeader>
          <CardContent>
            {assets.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  Tidak ada asset yang tersedia untuk dipinjam
                </p>
                <p className="text-sm">
                  Semua asset sedang dipinjam atau dalam maintenance
                </p>
              </div>
            ) : (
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
                    {assets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell className="font-medium">
                          {asset.name}
                        </TableCell>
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
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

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
      </div>
    </div>
  );
}
