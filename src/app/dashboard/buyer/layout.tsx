import React from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/Dashboard/DashboardShell";

export const instant = false;

const BUYER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/buyer", icon: "overview" },
  { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: "purchases" },
  { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: "reviews" },
  { label: "Profile", href: "/dashboard/buyer/profile", icon: "profile" },
];

export default function BuyerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      role="Buyer"
      roleLabel="Buyer Dashboard"
      navItems={BUYER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
