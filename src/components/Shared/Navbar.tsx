"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Logo from "@/components/Shared/Logo";
import { authClient, getDashboardPathByRole } from "@/lib/auth-client";
import {
  Compass,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Store,
  UserPlus,
  X,
} from "lucide-react";

type UserRole = "Admin" | "Seller" | "Buyer";

interface NavbarUser {
  name: string;
  role: UserRole;
}

interface NavbarProps {
  user?: NavbarUser | null;
  onLogout?: () => void;
}

const NAV_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore Products", href: "/products", icon: Compass },
  { label: "Become a Seller", href: "/become-seller", icon: Store },
] as const;

function getDashboardHref(role: UserRole): string {
  return getDashboardPathByRole(role);
}

export default function Navbar({ user: propUser = null, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const isDrawerOpen = openedPath === pathname;

  const sessionUser = session?.user
    ? {
        name: session.user.name,
        role: ((session.user as { role?: UserRole }).role || "Buyer") as UserRole,
      }
    : null;
  const user = propUser || sessionUser;

  const handleLogout = async () => {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      await authClient.signOut();
      toast.success("Logged out successfully.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out.");
    }
  };

  // Lock body scroll and listen for Escape when drawer is open
  useEffect(() => {
    if (!isDrawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenedPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen]);

  const isActiveRoute = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const dashboardHref = user ? getDashboardHref(user.role) : "/dashboard/buyer";

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-brand-border bg-brand-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-18 sm:px-6 lg:px-8">
          {/* Brand Logo & Name */}
          <Logo size="md" />

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const active = isActiveRoute(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                    active
                      ? "bg-brand-primary-soft text-brand-primary font-semibold"
                      : "text-brand-muted hover:bg-brand-bg hover:text-brand-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth / Dashboard Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                    pathname.startsWith("/dashboard")
                      ? "border-brand-primary bg-brand-primary-soft text-brand-primary"
                      : "border-brand-border bg-brand-surface text-brand-ink hover:border-brand-primary/40 hover:bg-brand-bg"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                    isActiveRoute("/login")
                      ? "bg-brand-primary-soft text-brand-primary"
                      : "text-brand-ink hover:bg-brand-bg"
                  }`}
                >
                  <span>Login</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger (44x44px touch target) */}
          <button
            type="button"
            onClick={() => setOpenedPath(pathname)}
            aria-label="Open navigation menu"
            aria-expanded={isDrawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-brand-border bg-brand-surface text-brand-ink transition-colors hover:bg-brand-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setOpenedPath(null)}
        className={`fixed inset-0 z-50 bg-brand-ink/40 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          isDrawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Right Slide-Over Drawer */}
      <aside
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!isDrawerOpen}
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-brand-border bg-brand-surface shadow-2xl transition-transform duration-300 ease-out md:hidden ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex h-16 items-center justify-between border-b border-brand-border px-4">
          <Logo size="sm" onClick={() => setOpenedPath(null)} />

          <button
            type="button"
            onClick={() => setOpenedPath(null)}
            aria-label="Close navigation menu"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <nav
          aria-label="Mobile navigation links"
          className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpenedPath(null)}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                  active
                    ? "bg-brand-primary-soft text-brand-primary font-semibold"
                    : "text-brand-ink hover:bg-brand-bg"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {user && (
            <Link
              href={dashboardHref}
              onClick={() => setOpenedPath(null)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                pathname.startsWith("/dashboard")
                  ? "bg-brand-primary-soft text-brand-primary font-semibold"
                  : "text-brand-ink hover:bg-brand-bg"
              }`}
            >
              <LayoutDashboard className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          )}
        </nav>

        {/* Drawer Footer Auth Actions */}
        <div className="border-t border-brand-border p-4">
          {user ? (
            <div className="space-y-3">
              <div className="rounded-xl bg-brand-bg px-3.5 py-2.5">
                <p className="truncate text-sm font-semibold text-brand-ink">
                  {user.name}
                </p>
                <p className="text-xs text-brand-muted">{user.role} Account</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenedPath(null);
                  handleLogout();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <Link
                href="/login"
                onClick={() => setOpenedPath(null)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-4 text-sm font-medium text-brand-ink transition-colors hover:bg-brand-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Login</span>
              </Link>
              <Link
                href="/register"
                onClick={() => setOpenedPath(null)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
