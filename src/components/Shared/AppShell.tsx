"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Shared/Navbar";
import Footer from "@/components/Shared/Footer";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <Suspense
        fallback={
          <header className="h-16 w-full border-b border-brand-border bg-brand-surface sm:h-18" />
        }
      >
        <Navbar />
      </Suspense>
      {children}
      <Footer />
    </>
  );
}
