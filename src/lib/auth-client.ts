import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { API_BASE_URL } from "@/lib/api";

// Better Auth React client routed through same-origin Next.js proxy in browser
export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : API_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false, input: false },
        status: { type: "string", required: false, input: false },
      },
    }),
  ],
});

export type AuthUserRole = "Admin" | "Seller" | "Buyer";

// Map user role to dashboard route
export function getDashboardPathByRole(role?: string | null): string {
  if (role === "Admin") return "/dashboard/admin";
  if (role === "Seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}
