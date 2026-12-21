import React, { Suspense } from "react";
import type { Metadata } from "next";
import LoginClient from "@/components/Auth/LoginClient";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Sign in to your PixelMart account to access purchased digital products, downloads, and your dashboard.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-brand-bg p-4">
          <div className="h-96 w-full max-w-md animate-pulse rounded-3xl bg-brand-surface" />
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
