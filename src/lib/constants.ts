export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Goal Portal";

export const ROLES = {
  EMPLOYEE: "EMPLOYEE",
  MANAGER: "MANAGER",
  ADMIN: "ADMIN",
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];

export const NAV_ITEMS = {
  employee: [
    { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { title: "My Goals", href: "/goals", icon: "Target" },
    { title: "Check-ins", href: "/check-ins", icon: "CalendarCheck" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
  ],
  manager: [
    { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { title: "Team Goals", href: "/team", icon: "Users" },
    { title: "Approvals", href: "/approvals", icon: "CheckCircle" },
    { title: "Analytics", href: "/analytics", icon: "BarChart3" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
  ],
  admin: [
    { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { title: "Organization", href: "/settings/organization", icon: "Building2" },
    { title: "Audit Logs", href: "/audit", icon: "ScrollText" },
    { title: "Analytics", href: "/analytics", icon: "BarChart3" },
    { title: "Reports", href: "/reports", icon: "FileDown" },
    { title: "Notifications", href: "/notifications", icon: "Bell" },
  ],
} as const;
