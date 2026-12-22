import React from "react";
import DashboardShell, {
  type DashboardNavItem,
} from "@/components/Dashboard/DashboardShell";

export const instant = false;

const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: "overview" },
  { label: "My Products", href: "/dashboard/seller/products", icon: "products" },
  { label: "Add Product", href: "/dashboard/seller/products/add", icon: "addProduct" },
];

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      role="Seller"
      roleLabel="Seller Dashboard"
      navItems={SELLER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
