import { AsteriskIcon, HomeIcon, SettingsIcon, User2Icon } from "lucide-react";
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
  { name: "Settings", icon: SettingsIcon, to: "/dashboard/settings" },
];
