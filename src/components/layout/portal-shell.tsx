import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import type { AppRole } from "@/lib/constants";

interface PortalShellProps {
  children: React.ReactNode;
  role?: AppRole;
  userName?: string;
  title?: string;
}

export function PortalShell({
  children,
  role = "EMPLOYEE",
  userName = "User",
  title = "Dashboard",
}: PortalShellProps) {
  return (
    <div className="flex h-screen overflow-hidden">
      <AppSidebar role={role} userName={userName} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader role={role} title={title} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
