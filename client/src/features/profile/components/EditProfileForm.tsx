import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Loader2 } from "lucide-react";
import { updateProfile } from "../hooks/useProfile";
import { AxiosError } from "axios";
import toast from "react-hot-toast";

interface EditProfileFormProps {
  userData: {
    fullName?: string;
    phoneNumber?: string;
    address?: string;
    department?: string;
    position?: string;
  };
  onSave: (data: Partial<EditProfileFormProps["userData"]>) => void;
}

export function EditProfileForm({ userData, onSave }: EditProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState<EditProfileFormProps["userData"]>({
    fullName: userData.fullName || "",
    phoneNumber: userData.phoneNumber || "",
    address: userData.address || "",
    department: userData.department || "",
    position: userData.position || "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const updatedProfile = await updateProfile(formData); // Panggil API PUT /profile

      // Jika berhasil (tidak throw error), update parent state
      if (updatedProfile) {
        onSave(formData); // Callback untuk update parent state atau context
        toast.success("Profil berhasil diperbarui!");
      } else {
        toast.error("Gagal memperbarui profile");
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof AxiosError
          ? err.response?.data?.message || "Terjadi kesalahan saat menyimpan"
          : err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Profil</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nama Lengkap *</Label>
              <Input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                placeholder="Masukkan nama lengkap"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">No. Telepon</Label>
              <Input
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Alamat</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Masukkan alamat lengkap"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Departemen</Label>
              <Input
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Nama departemen"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Posisi/Jabatan</Label>
              <Input
                id="position"
                name="position"
                value={formData.position}
                onChange={handleChange}
                placeholder="Posisi atau jabatan"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormData(userData)}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Simpan Perubahan
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
