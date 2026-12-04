"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PublicCoupon } from "@/lib/types";

const STORAGE_KEY = "lulu-treats-cart-v1";

export type CartLine = { productId: string; quantity: number };

type CartValue = {
  items: CartLine[];
  ready: boolean;
  count: number;
  coupon: PublicCoupon | null;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  setCoupon: (coupon: PublicCoupon | null) => void;
  clear: () => void;
};

type Toast = { id: string; message: string; tone: "success" | "error" };

type ToastValue = {
  success: (message: string) => void;
  error: (message: string) => void;
};

const CartContext = createContext<CartValue | null>(null);
const ToastContext = createContext<ToastValue | null>(null);

function normalize(items: CartLine[]) {
  return items
    .filter((item) => item && typeof item.productId === "string" && Number.isInteger(item.quantity))
    .map((item) => ({ productId: item.productId, quantity: Math.min(20, Math.max(1, item.quantity)) }));
}

export function Providers({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState<PublicCoupon | null>(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartLine[]; coupon?: PublicCoupon | null };
        if (Array.isArray(parsed.items)) setItems(normalize(parsed.items));
        if (parsed.coupon && typeof parsed.coupon.code === "string") setCoupon(parsed.coupon);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, coupon }));
  }, [items, coupon, ready]);

  function push(message: string, tone: Toast["tone"]) {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }

  const cart = useMemo<CartValue>(
    () => ({
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      coupon,
      addItem: (productId, quantity = 1) => {
        setItems((current) => {
          const existing = current.find((item) => item.productId === productId);
          if (!existing) return [...current, { productId, quantity: Math.min(20, quantity) }];
          return current.map((item) =>
            item.productId === productId ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item,
          );
        });
      },
      setQuantity: (productId, quantity) => {
        setItems((current) => {
          if (quantity <= 0) return current.filter((item) => item.productId !== productId);
          return current.map((item) =>
            item.productId === productId ? { ...item, quantity: Math.min(20, quantity) } : item,
          );
        });
      },
      removeItem: (productId) => setItems((current) => current.filter((item) => item.productId !== productId)),
      setCoupon,
      clear: () => {
        setItems([]);
        setCoupon(null);
      },
    }),
    [items, coupon, ready],
  );

  const toast = useMemo<ToastValue>(
    () => ({
      success: (message) => push(message, "success"),
      error: (message) => push(message, "error"),
    }),
    [],
  );

  return (
    <CartContext.Provider value={cart}>
      <ToastContext.Provider value={toast}>
        {children}
        <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
          {toasts.map((item) => (
            <p
              key={item.id}
              className={`pointer-events-auto max-w-sm rounded-full px-4 py-2 text-sm font-medium shadow-card ${
                item.tone === "success" ? "bg-chocolate text-cream" : "bg-petal text-white"
              }`}
            >
              {item.message}
            </p>
          ))}
        </div>
      </ToastContext.Provider>
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart is unavailable.");
  return value;
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("Notifications are unavailable.");
  return value;
}
