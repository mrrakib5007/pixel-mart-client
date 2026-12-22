"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import ProtectedRoute from "@/components/Auth/ProtectedRoute";
import { authClient } from "@/lib/auth-client";

// Resolves the role-specific profile route for authenticated users
function getProfilePathByRole(role?: string | null): string {
  if (role === "Admin") return "/dashboard/admin";
  if (role === "Seller") return "/dashboard/seller/profile";
  return "/dashboard/buyer/profile";
}

function ProfileRedirectInner() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending || !session?.user) return;
    const role = (session.user as { role?: string | null }).role;
    router.replace(getProfilePathByRole(role));
  }, [isPending, session, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-brand-bg px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
        <p className="text-sm font-medium text-brand-muted">
          Redirecting to your profile...
        </p>
      </div>
    </div>
  );
}

// Protected /profile entry that routes users to their role dashboard profile
export default function ProfileRedirectClient() {
  return (
    <ProtectedRoute>
      <ProfileRedirectInner />
    </ProtectedRoute>
  );
}
