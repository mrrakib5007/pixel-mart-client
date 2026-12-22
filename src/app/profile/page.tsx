import type { Metadata } from "next";
import ProfileRedirectClient from "@/components/Auth/ProfileRedirectClient";

export const metadata: Metadata = {
  title: "My Profile - PixelMart",
  description: "Access your PixelMart account profile.",
};

// Shared protected profile route that redirects based on user role
export default function ProfilePage() {
  return <ProfileRedirectClient />;
}
