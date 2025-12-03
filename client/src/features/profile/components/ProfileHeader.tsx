import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { UserProfile } from "../types";

export function ProfileHeader({
  fullName,
  department,
  phoneNumber,
  position,
  address,
}: UserProfile) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex items-center gap-4 p-6  from-blue-50 to-indigo-50 rounded-lg border">
      <Avatar className="h-20 w-20">
        <AvatarFallback className="text-xl font-semibold bg-blue-500 text-white">
          {getInitials(fullName || "User")}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-gray-900">{fullName}</h2>
      </div>
      <div className="text-sm text-gray-600 space-y-1">
        {position && <p>{position}</p>}
        {department && <p>{department}</p>}
        {phoneNumber && <p>{phoneNumber}</p>}
        {address && <p>{address}</p>}
      </div>
    </div>
  );
}
