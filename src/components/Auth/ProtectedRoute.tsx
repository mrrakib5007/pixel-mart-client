"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { authClient, type AuthUserRole } from "@/lib/auth-client";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: AuthUserRole[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | { id: string; role?: AuthUserRole; status?: string }
    | undefined;

  const userRole = (user?.role || "Buyer") as AuthUserRole;
  const isBlocked = user?.status === "Blocked";
  const isAuthorizedRole =
    !allowedRoles || allowedRoles.length === 0 || allowedRoles.includes(userRole);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!isBlocked && !isAuthorizedRole) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, isBlocked, isAuthorizedRole, pathname, router]);

  // Wait for session check on page reload before redirecting
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-brand-bg px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2
            className="h-8 w-8 animate-spin text-brand-primary"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-brand-muted">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !isAuthorizedRole) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-brand-bg px-4">
        <Loader2
          className="h-7 w-7 animate-spin text-brand-primary"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-brand-bg px-4 py-12">
        <div className="max-w-md rounded-2xl border border-brand-border bg-brand-surface p-8 text-center shadow-xs">
          <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-brand-error">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="font-jakarta text-xl font-extrabold text-brand-ink">
            Account Blocked
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            Your account has been blocked by an administrator. Please contact
            support for assistance.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
