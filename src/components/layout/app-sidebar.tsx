"use client";

import { ChevronLeft, ChevronRight, Target } from "lucide-react";
import { APP_NAME, type AppRole } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui.store";
import { Button } from "@/components/ui/button";
import { RoleNav } from "@/components/layout/role-nav";

interface AppSidebarProps {
  role?: AppRole;
  userName?: string;
}

export function AppSidebar({ role = "EMPLOYEE", userName = "User" }: AppSidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <aside
      className={cn(
        "hidden h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300 md:flex",
        sidebarCollapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Target className="h-4 w-4" />
        </div>
        {!sidebarCollapsed && (
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none">{APP_NAME}</span>
            <span className="text-xs text-muted-foreground">Enterprise</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <RoleNav role={role} collapsed={sidebarCollapsed} />
      </div>

      <div className="border-t border-sidebar-border p-3">
        {!sidebarCollapsed && (
          <div className="mb-3 px-2">
            <p className="truncate text-sm font-medium">{userName}</p>
            <p className="text-xs capitalize text-muted-foreground">{role.toLowerCase()}</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="w-full"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
    </aside>
  );
}
