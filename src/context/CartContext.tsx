"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { CartItem, Producto } from "@/types/database";

const CART_STORAGE_KEY = "mayda_carrito_v1";
const EMPTY_CART: CartItem[] = [];

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isHydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  getItemQuantity: (productId: string) => number;
  addItem: (
    product: Pick<Producto, "id" | "nombre" | "precio" | "imagen_url">
  ) => void;
  decrementItem: (productId: string) => void;
  updateQuantity: (productId: string, cantidad: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  syncWithCatalog: (products: Producto[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

// Minimal external store synced with localStorage for hydration-safe React 19 reads.
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getCartSnapshot(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    cachedItems = parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.id === "string" &&
        typeof item.nombre === "string" &&
        typeof item.precio === "number" &&
        typeof item.cantidad === "number" &&
        item.cantidad > 0
    );
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCart(next: CartItem[]) {
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedItems = next;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
  } catch {
    // Ignore storage quota or private browsing errors.
  }
  emitChange();
}

const emptySubscribe = () => () => {};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (product: Pick<Producto, "id" | "nombre" | "precio" | "imagen_url">) => {
      const prev = getCartSnapshot();
      const existing = prev.find((i) => i.id === product.id);
      const next = existing
        ? prev.map((i) =>
            i.id === product.id
              ? {
                  ...i,
                  nombre: product.nombre,
                  precio: Number(product.precio),
                  imagen_url: product.imagen_url,
                  cantidad: i.cantidad + 1,
                }
              : i
          )
        : [
            ...prev,
            {
              id: product.id,
              nombre: product.nombre,
              precio: Number(product.precio),
              imagen_url: product.imagen_url,
              cantidad: 1,
            },
          ];
      writeCart(next);
    },
    []
  );

  const decrementItem = useCallback((productId: string) => {
    const prev = getCartSnapshot();
    const next = prev
      .map((i) =>
        i.id === productId ? { ...i, cantidad: i.cantidad - 1 } : i
      )
      .filter((i) => i.cantidad > 0);
    writeCart(next);
  }, []);

  const updateQuantity = useCallback((productId: string, cantidad: number) => {
    const prev = getCartSnapshot();
    if (cantidad <= 0) {
      writeCart(prev.filter((i) => i.id !== productId));
      return;
    }
    writeCart(
      prev.map((i) =>
        i.id === productId ? { ...i, cantidad: Math.floor(cantidad) } : i
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = getCartSnapshot();
    writeCart(prev.filter((i) => i.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_CART);
  }, []);

  // Keeps localStorage prices/names aligned with live Supabase catalog and removes paused items.
  const syncWithCatalog = useCallback((products: Producto[]) => {
    if (!products.length) return;
    const prev = getCartSnapshot();
    if (!prev.length) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    let changed = false;
    const next: CartItem[] = [];
    for (const item of prev) {
      const fresh = byId.get(item.id);
      if (!fresh || !fresh.disponible) {
        changed = true;
        continue;
      }
      const freshPrice = Number(fresh.precio);
      if (
        fresh.nombre !== item.nombre ||
        freshPrice !== item.precio ||
        fresh.imagen_url !== item.imagen_url
      ) {
        changed = true;
        next.push({
          ...item,
          nombre: fresh.nombre,
          precio: freshPrice,
          imagen_url: fresh.imagen_url,
        });
      } else {
        next.push(item);
      }
    }
    if (changed) {
      writeCart(next);
    }
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => items.find((i) => i.id === productId)?.cantidad ?? 0,
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.cantidad, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, i) => sum + i.precio * i.cantidad, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      totalPrice,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      getItemQuantity,
      addItem,
      decrementItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncWithCatalog,
    }),
    [
      items,
      totalItems,
      totalPrice,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      getItemQuantity,
      addItem,
      decrementItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncWithCatalog,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart debe usarse dentro de un <CartProvider>.");
  }
  return ctx;
}
