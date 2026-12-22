import React from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/Dashboard/DashboardShell";

export const instant = false;

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview" },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      role="Admin"
      roleLabel="Admin Dashboard"
      navItems={ADMIN_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
