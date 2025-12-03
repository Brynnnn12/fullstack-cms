import { SidebarHeader } from "@/components/ui/sidebar";
import { Briefcase } from "lucide-react";

export const AppSidebarHeader = () => {
  return (
    <SidebarHeader>
      <div className="flex items-center gap-2 px-2 py-1">
        <Briefcase className="h-6 w-6" />
        <span className="text-lg font-bold group-data-[collapsible=icon]:hidden">
          Sistem Pinjam Aset
        </span>
      </div>
    </SidebarHeader>
  );
};
