"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CheckCircle,
  FileDown,
  LayoutDashboard,
  ScrollText,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, type AppRole } from "@/lib/constants";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Target,
  CalendarCheck,
  Bell,
  Users,
  CheckCircle,
  BarChart3,
  Building2,
  ScrollText,
  FileDown,
};

interface RoleNavProps {
  role: AppRole;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function RoleNav({ role, collapsed = false, onNavigate }: RoleNavProps) {
  const pathname = usePathname();
  const roleKey = role.toLowerCase() as keyof typeof NAV_ITEMS;
  const items = NAV_ITEMS[roleKey] ?? NAV_ITEMS.employee;

  return (
    <nav className="flex flex-col gap-1 px-2">
      {items.map((item) => {
        const Icon = iconMap[item.icon];
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            {!collapsed && <span>{item.title}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
