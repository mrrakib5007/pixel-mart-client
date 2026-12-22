import type { Metadata } from "next";
import AdminPaymentsClient from "@/components/Dashboard/Admin/AdminPaymentsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Payment Management | Admin Dashboard | PixelMart",
  description:
    "Inspect gateway-verified payment records and validation dates on PixelMart.",
};

export default function AdminPaymentsPage() {
  return <AdminPaymentsClient />;
}
