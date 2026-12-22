"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Logo from "@/components/Shared/Logo";
import { useCart } from "@/context/CartContext";
import { apiUrl } from "@/lib/api";
import { authClient, getDashboardPathByRole } from "@/lib/auth-client";
import {
  ChevronDown,
  Compass,
  Heart,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShoppingCart,
  Store,
  UserPlus,
  X,
} from "lucide-react";

type UserRole = "Admin" | "Seller" | "Buyer";

interface NavbarUser {
  name: string;
  email?: string;
  image?: string | null;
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

function UserAvatar({
  name,
  image,
  sizeClass = "h-9 w-9",
}: {
  name: string;
  image?: string | null;
  sizeClass?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(image && failedSrc !== image);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-primary/25 bg-brand-primary-soft text-xs font-bold text-brand-primary ${sizeClass}`}
    >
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

export default function Navbar({ user: propUser = null, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { cartCount } = useCart();

  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [wishlistCount, setWishlistCount] = useState<number>(0);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const isDrawerOpen = openedPath === pathname;
  const isProfileMenuOpen = menuPath === pathname;

  const sessionUser: NavbarUser | null = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: ((session.user as { role?: UserRole }).role || "Buyer") as UserRole,
      }
    : null;
  const user = propUser || sessionUser;

  const handleLogout = async () => {
    setMenuPath(null);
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

  // Close desktop profile popup on outside click or Escape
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuPath(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  // Sync Buyer wishlist count badge in Navbar
  const isBuyerSession = user?.role === "Buyer";
  useEffect(() => {
    if (!isBuyerSession) return;
    let cancelled = false;

    async function loadWishlistCount() {
      try {
        const res = await fetch(apiUrl("/api/buyer/wishlist"), {
          credentials: "include",
        });
        const json = await res.json();
        if (
          !cancelled &&
          res.ok &&
          json.success &&
          Array.isArray(json.data?.productIds)
        ) {
          setWishlistCount(json.data.productIds.length);
        }
      } catch {
        // Ignore silent background wishlist count errors
      }
    }

    loadWishlistCount();
    const onUpdated = () => {
      loadWishlistCount();
    };
    window.addEventListener("pixelmart:wishlist-updated", onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("pixelmart:wishlist-updated", onUpdated);
    };
  }, [isBuyerSession]);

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

          {/* Desktop Auth / Profile Popup */}
          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <div className="flex items-center gap-2.5">
                {user.role === "Buyer" && (
                  <>
                    <Link
                      href="/wishlist"
                      aria-label={`Wishlist with ${wishlistCount} items`}
                      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-ink transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                    >
                      <Heart className="h-4.5 w-4.5" aria-hidden="true" />
                      {wishlistCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>

                    <Link
                      href="/checkout"
                      aria-label={`Shopping cart with ${cartCount} items`}
                      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                    >
                      <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />
                      {cartCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}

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
                  <UserAvatar
                    name={user.name}
                    image={user.image}
                    sizeClass="h-9 w-9"
                  />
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
                    aria-label="User account menu"
                    className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-brand-border bg-brand-surface p-2 shadow-xl"
                  >
                    {/* User Info Header */}
                    <div className="flex items-center gap-3 rounded-xl bg-brand-bg px-3 py-2.5">
                      <UserAvatar
                        name={user.name}
                        image={user.image}
                        sizeClass="h-10 w-10"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-jakarta text-sm font-bold text-brand-ink">
                          {user.name}
                        </p>
                        {user.email && (
                          <p className="truncate text-xs text-brand-muted">
                            {user.email}
                          </p>
                        )}
                        <span className="mt-1 inline-block rounded-full bg-brand-primary-soft px-2 py-0.5 text-[10px] font-semibold text-brand-primary">
                          {user.role}
                        </span>
                      </div>
                    </div>

                    {/* Navigation & Logout Actions */}
                    <div className="mt-1.5 space-y-1">
                      <Link
                        href={dashboardHref}
                        role="menuitem"
                        onClick={() => setMenuPath(null)}
                        className={`flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                          pathname.startsWith("/dashboard")
                            ? "bg-brand-primary-soft font-semibold text-brand-primary"
                            : "text-brand-ink hover:bg-brand-bg"
                        }`}
                      >
                        <LayoutDashboard
                          className="h-4 w-4 text-brand-primary"
                          aria-hidden="true"
                        />
                        <span>Dashboard</span>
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
              </div>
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
            <>
              {user.role === "Buyer" && (
                <Link
                  href="/checkout"
                  onClick={() => setOpenedPath(null)}
                  className={`flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                    pathname === "/checkout"
                      ? "bg-brand-primary-soft text-brand-primary font-semibold"
                      : "text-brand-ink hover:bg-brand-bg"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <ShoppingCart
                      className="h-4.5 w-4.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Cart &amp; Checkout</span>
                  </span>
                  {cartCount > 0 && (
                    <span className="rounded-full bg-brand-primary px-2 py-0.5 text-xs font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}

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
            </>
          )}
        </nav>

        {/* Drawer Footer Auth Actions */}
        <div className="border-t border-brand-border p-4">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-brand-bg px-3.5 py-2.5">
                <UserAvatar
                  name={user.name}
                  image={user.image}
                  sizeClass="h-10 w-10"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-brand-ink">
                    {user.name}
                  </p>
                  {user.email && (
                    <p className="truncate text-xs text-brand-muted">
                      {user.email}
                    </p>
                  )}
                  <span className="mt-1 inline-block rounded-full bg-brand-primary-soft px-2 py-0.5 text-[10px] font-semibold text-brand-primary">
                    {user.role}
                  </span>
                </div>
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
