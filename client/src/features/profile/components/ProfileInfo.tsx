import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Phone, MapPin, Calendar, Briefcase } from "lucide-react";
import type { UserData } from "../types";

export function ProfileInfo({ userData }: { userData: UserData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Informasi Profil</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <User className="text-gray-500" />
          <span>{userData.fullName || "-"}</span>
        </div>
        <div className="flex items-center gap-4">
          <Mail className="text-gray-500" />
          <span>{userData.email || "-"}</span>
        </div>
        <div className="flex items-center gap-4">
          <Phone className="text-gray-500" />
          <span>{userData.phoneNumber || "-"}</span>
        </div>
        <div className="flex items-center gap-4">
          <MapPin className="text-gray-500" />
          <span>{userData.address || "-"}</span>
        </div>
        <div className="flex items-center gap-4">
          <Briefcase className="text-gray-500" />
          <span>{userData.position || "-"}</span>
        </div>
        <div className="flex items-center gap-4">
          <Calendar className="text-gray-500" />
          <span>{userData.department || "-"}</span>
        </div>
      </CardContent>
    </Card>
  );
}
