import { PortalShell } from "@/components/layout/portal-shell";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env/client";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <PortalShell role="EMPLOYEE" userName="Demo User">
        {children}
      </PortalShell>
    );
  }

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <PortalShell role={user.role} userName={user.fullName}>
      {children}
    </PortalShell>
  );
}
