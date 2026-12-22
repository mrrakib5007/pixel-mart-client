"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { authClient } from "@/lib/auth-client";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  thumbnail: string;
  fileType: string;
  sellerName: string;
  price: number;
  discountPrice?: number | null;
}

interface CartContextValue {
  items: CartItem[];
  cartCount: number;
  addToCart: (item: CartItem) => { added: boolean; reason?: string };
  removeFromCart: (idOrSlug: string) => void;
  clearCart: () => void;
  isInCart: (idOrSlug: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_EVENT = "pixelmart-cart-changed";

function subscribeCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function readCartRaw(storageKey: string): string {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(storageKey) || "[]";
}

function writeCart(storageKey: string, items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id || "guest";
  const storageKey = `pixelmart_cart_${userId}`;

  const rawJson = useSyncExternalStore(
    subscribeCart,
    () => readCartRaw(storageKey),
    () => "[]"
  );

  const items: CartItem[] = useMemo(() => {
    try {
      const parsed = JSON.parse(rawJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawJson]);

  const isInCart = useCallback(
    (idOrSlug: string) =>
      items.some((item) => item.id === idOrSlug || item.slug === idOrSlug),
    [items]
  );

  const addToCart = useCallback(
    (item: CartItem) => {
      if (items.some((existing) => existing.id === item.id || existing.slug === item.slug)) {
        return { added: false, reason: "already_in_cart" };
      }
      writeCart(storageKey, [...items, item]);
      return { added: true };
    },
    [items, storageKey]
  );

  const removeFromCart = useCallback(
    (idOrSlug: string) => {
      const filtered = items.filter(
        (item) => item.id !== idOrSlug && item.slug !== idOrSlug
      );
      writeCart(storageKey, filtered);
    },
    [items, storageKey]
  );

  const clearCart = useCallback(() => {
    writeCart(storageKey, []);
  }, [storageKey]);

  const value = useMemo(
    () => ({
      items,
      cartCount: items.length,
      addToCart,
      removeFromCart,
      clearCart,
      isInCart,
    }),
    [items, addToCart, removeFromCart, clearCart, isInCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
