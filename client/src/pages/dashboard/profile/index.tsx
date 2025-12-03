import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileInfo } from "@/features/profile/components/ProfileInfo";
import { EditProfileForm } from "@/features/profile/components/EditProfileForm";
import type { UpdateUser } from "@/features/profile/types";
import { useAuthContext } from "@/hooks/useAuthContext";

export function Profile() {
  const { user, token, login } = useAuthContext();

  const userData = {
    fullName: user?.profile?.fullName || "",
    department: user?.profile?.department || "",
    phoneNumber: user?.profile?.phoneNumber || "",
    position: user?.profile?.position || "",
    address: user?.profile?.address || "",
    email: user?.email || "",
  };

  const handleSaveProfile = (newProfileData: UpdateUser) => {
    if (token && user && user.profile) {
      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          ...newProfileData,
        },
      };

      login(token, updatedUser);
    }
  };

  return (
    <div className="space-y-6 fade-in animate-in duration-500">
      <ProfileHeader
        fullName={userData.fullName}
        department={userData.department}
        phoneNumber={userData.phoneNumber}
        position={userData.position}
        address={userData.address}
      />

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="profile">Profil Saya</TabsTrigger>
          <TabsTrigger value="edit">Edit Data</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <ProfileInfo userData={userData} />
        </TabsContent>

        <TabsContent value="edit" className="mt-6">
          <EditProfileForm userData={userData} onSave={handleSaveProfile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
