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
import { getLoans, createLoan } from "@/features/loans/hooks/useLoan";
import { getAssets } from "@/features/asset/hooks/useAsset";
import type { Loan, CreateLoanInput } from "@/features/loans/types";
import type { Asset } from "@/features/asset/types";
import { toast } from "react-hot-toast";
import { useAuthContext } from "@/hooks/useAuthContext";

export function LoanManagement() {
  const { user } = useAuthContext();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch loans and available assets on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch loans (filtered by role in backend)
        const loansResponse = await getLoans({});
        setLoans(loansResponse.data);

        // Fetch available assets for loan creation
        const assetsResponse = await getAssets({ status: "AVAILABLE" });
        setAssets(assetsResponse.data);
      } catch (error) {
        toast.error("Gagal memuat data");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

      // Refresh data
      const loansResponse = await getLoans({});
      setLoans(loansResponse.data);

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

  const getStatusBadge = (status: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      ONGOING: "default",
      RETURNED: "secondary",
      OVERDUE: "destructive",
      ISSUE: "outline",
    };

    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">
            Memuat data peminjaman...
          </p>
        </div>
      </div>
    );
  }

  const isAdmin = user?.roles?.includes("ADMIN");

  return (
    <div className="space-y-6">
      {/* Loan History Section */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Peminjaman</CardTitle>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Daftar semua peminjaman di sistem"
              : "Daftar peminjaman Anda"}
          </p>
        </CardHeader>
        <CardContent>
          {loans.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {isAdmin
                  ? "Belum ada peminjaman di sistem"
                  : "Anda belum pernah meminjam asset"}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>Peminjam</TableHead>
                    <TableHead>Tanggal Pinjam</TableHead>
                    <TableHead>Tanggal Kembali</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Catatan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loans.map((loan) => (
                    <TableRow key={loan.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{loan.asset.name}</div>
                          <div className="text-sm text-gray-600">
                            Kode: {loan.asset.code}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {loan.user.profile.fullName}
                          </div>
                          <div className="text-sm text-gray-600">
                            {loan.user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(loan.borrowDate).toLocaleDateString("id-ID")}
                      </TableCell>
                      <TableCell>
                        {loan.returnDate
                          ? new Date(loan.returnDate).toLocaleDateString(
                              "id-ID"
                            )
                          : "-"}
                      </TableCell>
                      <TableCell>{getStatusBadge(loan.status)}</TableCell>
                      <TableCell>{loan.notes || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Assets Section */}
      <Card>
        <CardHeader>
          <CardTitle>Asset Tersedia</CardTitle>
          <p className="text-sm text-muted-foreground">
            Pilih asset yang ingin dipinjam dari daftar asset yang tersedia.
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
  );
}
