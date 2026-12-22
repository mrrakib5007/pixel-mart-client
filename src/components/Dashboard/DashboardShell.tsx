"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  ShoppingBag,
  Ticket,
  TrendingUp,
  User,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import ProtectedRoute from "@/components/Auth/ProtectedRoute";
import Logo from "@/components/Shared/Logo";
import { authClient, type AuthUserRole } from "@/lib/auth-client";

export type DashboardIconKey =
  | "overview"
  | "purchases"
  | "reviews"
  | "profile"
  | "products"
  | "addProduct"
  | "sales"
  | "earnings"
  | "users"
  | "sellers"
  | "orders"
  | "payments"
  | "messages"
  | "wishlist"
  | "coupons";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: DashboardIconKey;
}

interface DashboardShellProps {
  role: AuthUserRole;
  roleLabel: string;
  navItems: DashboardNavItem[];
  children: React.ReactNode;
}

const ICONS: Record<DashboardIconKey, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  purchases: ShoppingBag,
  reviews: MessageSquare,
  profile: User,
  products: Package,
  addProduct: PlusCircle,
  sales: TrendingUp,
  earnings: Wallet,
  users: Users,
  sellers: UserCheck,
  orders: ClipboardList,
  payments: CreditCard,
  messages: Mail,
  wishlist: Heart,
  coupons: Ticket,
};

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

function DashboardAvatar({
  name,
  image,
}: {
  name: string;
  image?: string | null;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(image && failedSrc !== image);

  return (
    <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-primary/25 bg-brand-primary-soft text-xs font-bold text-brand-primary">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image as string}
          alt={name}
          onError={() => setFailedSrc(image || null)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </span>
  );
}

function DashboardContent({
  roleLabel,
  navItems,
  children,
}: Omit<DashboardShellProps, "role">) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const isMobileOpen = openedPath === pathname;
  const isProfileMenuOpen = menuPath === pathname;

  const user = session?.user as
    | { name: string; email: string; image?: string | null; role?: string }
    | undefined;

  useEffect(() => {
    if (!isMobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedPath(null);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileOpen]);

  // Close top-right profile popup on outside click or Escape
  useEffect(() => {
    if (!isProfileMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setMenuPath(null);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isProfileMenuOpen]);

  const baseHref = navItems[0]?.href;
  const activeNav = navItems
    .filter((item) => {
      if (item.href === baseHref) return pathname === item.href;
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    })
    .sort((a, b) => b.href.length - a.href.length)[0];

  const isActive = (href: string) => activeNav?.href === href;
  const pageTitle = activeNav ? activeNav.label : "Dashboard";

  const handleLogout = async () => {
    setMenuPath(null);
    try {
      await authClient.signOut();
      toast.success("Logged out successfully.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out.");
    }
  };

  const renderSidebarLinks = (onNavigate?: () => void) => (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-5">
      <div>
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {roleLabel}
        </p>
        <nav aria-label={`${roleLabel} navigation`} className="space-y-1">
          {navItems.map((item) => {
            const Icon = ICONS[item.icon] || LayoutDashboard;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  active
                    ? "bg-brand-primary font-semibold text-white shadow-xs"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1.5 border-t border-slate-800 pt-4">
        <Link
          href="/products"
          onClick={onNavigate}
          className="flex min-h-10 items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Back to Marketplace</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            handleLogout();
          }}
          className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Fixed Left Sidebar (Desktop - Dark Navy Blue) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800 bg-slate-900 lg:flex">
        <div className="flex h-16 items-center border-b border-slate-800 px-5">
          <Logo size="sm" inverted />
        </div>
        {renderSidebarLinks()}
      </aside>

      {/* Mobile Sidebar Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setOpenedPath(null)}
        className={`fixed inset-0 z-40 bg-brand-ink/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${
          isMobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Slide-Over Sidebar (Dark Navy Blue) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Dashboard navigation"
        aria-hidden={!isMobileOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-68 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-900 shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
          <Logo size="sm" inverted onClick={() => setOpenedPath(null)} />
          <button
            type="button"
            onClick={() => setOpenedPath(null)}
            aria-label="Close dashboard menu"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {renderSidebarLinks(() => setOpenedPath(null))}
      </aside>

      {/* Right Column: Fixed Top Header + Dynamic Page Content */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Fixed Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-brand-border bg-brand-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpenedPath(pathname)}
              aria-label="Open dashboard menu"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-brand-border bg-brand-surface text-brand-ink hover:bg-brand-bg lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="font-jakarta text-lg font-extrabold tracking-tight text-brand-ink sm:text-xl">
              {pageTitle}
            </h1>
          </div>

          {user && (
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() =>
                  setMenuPath((prev) => (prev === pathname ? null : pathname))
                }
                aria-expanded={isProfileMenuOpen}
                aria-haspopup="menu"
                aria-label="Open profile menu"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-brand-border bg-brand-surface py-1 pr-2.5 pl-1 transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <DashboardAvatar name={user.name} image={user.image} />
                <ChevronDown
                  className={`h-4 w-4 text-brand-muted transition-transform duration-150 ${
                    isProfileMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isProfileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Dashboard user menu"
                  className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-brand-border bg-brand-surface p-2 shadow-xl"
                >
                  {/* User Info Header */}
                  <div className="flex items-center gap-3 rounded-xl bg-brand-bg px-3 py-2.5">
                    <DashboardAvatar name={user.name} image={user.image} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-jakarta text-sm font-bold text-brand-ink">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-brand-muted">
                        {user.email}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-brand-primary-soft px-2 py-0.5 text-[10px] font-semibold text-brand-primary">
                        {user.role || "Buyer"}
                      </span>
                    </div>
                  </div>

                  {/* Main Site & Logout Actions */}
                  <div className="mt-1.5 space-y-1">
                    <Link
                      href="/"
                      role="menuitem"
                      onClick={() => setMenuPath(null)}
                      className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-brand-ink transition-colors hover:bg-brand-bg"
                    >
                      <Home
                        className="h-4 w-4 text-brand-primary"
                        aria-hidden="true"
                      />
                      <span>Back to Main Site</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-brand-error transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardShell({
  role,
  roleLabel,
  navItems,
  children,
}: DashboardShellProps) {
  return (
    <ProtectedRoute allowedRoles={[role]}>
      <DashboardContent roleLabel={roleLabel} navItems={navItems}>
        {children}
      </DashboardContent>
    </ProtectedRoute>
  );
}
