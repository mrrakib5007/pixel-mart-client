import React from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/Dashboard/DashboardShell";

export const instant = false;

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview" },
  { label: "Users", href: "/dashboard/admin/users", icon: "users" },
  {
    label: "Seller Applications",
    href: "/dashboard/admin/sellers",
    icon: "sellers",
  },
  { label: "Products", href: "/dashboard/admin/products", icon: "products" },
  { label: "Orders", href: "/dashboard/admin/orders", icon: "orders" },
  { label: "Payments", href: "/dashboard/admin/payments", icon: "payments" },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: "reviews" },
  { label: "Coupons", href: "/dashboard/admin/coupons", icon: "coupons" },
  { label: "Messages", href: "/dashboard/admin/messages", icon: "messages" },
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
