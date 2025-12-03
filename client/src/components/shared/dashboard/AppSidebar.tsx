import { Sidebar, SidebarFooter } from "@/components/ui/sidebar";
import { AppSidebarHeader } from "./AppSidebarHeader";
import { AppSidebarContent } from "./AppSidebarContent";
import { UserDropdown } from "./UserDropdown";
import { useAuthContext } from "@/hooks/useAuthContext";
import toast from "react-hot-toast";

export const AppSidebar = () => {
  const { logout } = useAuthContext();

  const handleLogout = () => {
    logout();
    toast.success("Berhasil logout");
  };
  return (
    <Sidebar collapsible="icon">
      <AppSidebarHeader />
      <AppSidebarContent />
      <SidebarFooter className="px-4">
        <UserDropdown onLogout={handleLogout} />
      </SidebarFooter>
    </Sidebar>
  );
};
