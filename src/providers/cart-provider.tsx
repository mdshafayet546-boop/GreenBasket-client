"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem } from "@/types";
import { toast } from "sonner";

export type AddToCartResult = {
  ok: boolean;
  reason: "added" | "updated" | "invalid" | "store_mismatch" | "max_stock" | "out_of_stock";
  addedQuantity: number;
};

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => AddToCartResult;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  removeInvalidItems: () => number;
  isInCart: (productId: string) => boolean;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "greenbasket_cart";

function isValidCartProductId(value: unknown): value is string {
  return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
}

function sanitizeCartItems(items: unknown[]): { items: CartItem[]; removedCount: number } {
  const valid: CartItem[] = [];
  let removedCount = 0;

  for (const raw of items) {
    if (!raw || typeof raw !== "object") {
      removedCount++;
      continue;
    }
    const item = raw as Partial<CartItem> & { productId?: unknown };
    if (!isValidCartProductId(item.productId)) {
      removedCount++;
      continue;
    }
    // Keep only structurally valid cart items; quantity/price are clamped below by cart operations.
    valid.push({
      productId: item.productId,
      name: typeof item.name === "string" ? item.name : "Product",
      price: Number(item.price) > 0 ? Number(item.price) : 0,
      originalPrice: typeof item.originalPrice === "number" ? item.originalPrice : undefined,
      image: typeof item.image === "string" ? item.image : "",
      unit: typeof item.unit === "string" ? item.unit : "",
      quantity: Number.isFinite(Number(item.quantity)) && Number(item.quantity) > 0 ? Math.floor(Number(item.quantity)) : 1,
      stock: Number.isFinite(Number(item.stock)) && Number(item.stock) >= 0 ? Math.floor(Number(item.stock)) : 99,
      storeId: typeof item.storeId === "string" ? item.storeId : undefined,
    });
  }

  return { items: valid, removedCount };
}

function loadCart(): { items: CartItem[]; removedCount: number } {
  if (typeof window === "undefined") return { items: [], removedCount: 0 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], removedCount: 0 };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { items: [], removedCount: 0 };
    return sanitizeCartItems(parsed);
  } catch {
    return { items: [], removedCount: 0 };
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const { items: stored, removedCount } = loadCart();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(stored);
    setHydrated(true);

    if (removedCount > 0) {
      // Persist cleaned cart immediately so stale demo IDs (e.g. "p-1") never reach checkout.
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      toast.info(
        removedCount === 1
          ? "An outdated demo product was removed from your cart. Please add real products from the shop."
          : `${removedCount} outdated demo products were removed from your cart. Please add real products from the shop.`,
      );
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1): AddToCartResult => {
    if (!isValidCartProductId(item.productId)) {
      toast.info("This product is a demo preview and can't be added to cart. Please choose a real product from the shop.");
      return { ok: false, reason: "invalid", addedQuantity: 0 };
    }

    const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
    const existing = items.find((i) => i.productId === item.productId);
    const existingStoreId = items.find((i) => Boolean(i.storeId))?.storeId;
    const stockLimit = Number.isFinite(Number(item.stock)) && Number(item.stock) > 0 ? Math.floor(Number(item.stock)) : 99;

    if (!existing && item.storeId && existingStoreId && item.storeId !== existingStoreId) {
      toast.error("You can only order from one store at a time. Please complete or clear your current cart first.");
      return { ok: false, reason: "store_mismatch", addedQuantity: 0 };
    }

    if (stockLimit <= 0) {
      toast.error("This product is out of stock.");
      return { ok: false, reason: "out_of_stock", addedQuantity: 0 };
    }

    if (existing) {
      const nextQty = Math.min(existing.quantity + safeQty, stockLimit);
      if (nextQty === existing.quantity) {
        toast.info("Maximum stock limit reached");
        return { ok: false, reason: "max_stock", addedQuantity: 0 };
      }
      setItems((prev) =>
        prev.map((i) => (i.productId === item.productId ? { ...i, quantity: nextQty, stock: stockLimit, price: item.price } : i)),
      );
      toast.success("Cart updated");
      return { ok: true, reason: "updated", addedQuantity: nextQty - existing.quantity };
    }

    const nextQty = Math.min(safeQty, stockLimit);
    setItems((prev) => [...prev, { ...item, quantity: nextQty }]);
    toast.success("Added to cart");
    return { ok: true, reason: "added", addedQuantity: nextQty };
  }, [items]);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
    toast.success("Item removed from cart");
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) => {
        if (i.productId !== productId) return i;
        const nextQty = Math.min(quantity, i.stock || 99);
        return { ...i, quantity: nextQty };
      });
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const removeInvalidItems = useCallback(() => {
    let removed = 0;
    setItems((prev) => {
      const sanitized = sanitizeCartItems(prev as unknown[]);
      removed = sanitized.removedCount;
      if (sanitized.removedCount > 0) {
        toast.info(
          sanitized.removedCount === 1
            ? "An outdated demo product was removed from your cart."
            : `${sanitized.removedCount} outdated demo products were removed from your cart.`,
        );
        return sanitized.items;
      }
      return prev;
    });
    return removed;
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      items,
      itemCount,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      removeInvalidItems,
      isInCart: (productId: string) => items.some((i) => i.productId === productId),
      getItemQuantity: (productId: string) =>
        items.find((i) => i.productId === productId)?.quantity ?? 0,
    };
  }, [items, addItem, removeItem, updateQuantity, clearCart, removeInvalidItems]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
