import {
  AsteriskIcon,
  HomeIcon,
  SettingsIcon,
  User2Icon,
  PackageIcon,
  BookOpenIcon,
  DollarSignIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface SidebarItem {
  name: string;
  icon: LucideIcon;
  to: string;
}

export const sidebarItems: SidebarItem[] = [
  { name: "Home", icon: HomeIcon, to: "/dashboard" },
  { name: "Profile", icon: User2Icon, to: "/dashboard/profile" },
  { name: "Asset", icon: AsteriskIcon, to: "/dashboard/asset" },
  { name: "Riwayat Peminjaman", icon: BookOpenIcon, to: "/dashboard/loans" },
  { name: "Pinjam Asset", icon: PackageIcon, to: "/dashboard/borrow" },
  { name: "Denda", icon: DollarSignIcon, to: "/dashboard/fines" },
  { name: "Settings", icon: SettingsIcon, to: "/dashboard/settings" },
];
