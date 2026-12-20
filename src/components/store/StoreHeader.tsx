"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { useCart } from "@/context/CartContext";
import { STORE_NAME } from "@/lib/supabase/env";

export function StoreHeader() {
  const { totalItems, isHydrated, openDrawer } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-kraft-200/90 bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 focus:outline-none"
        >
          <BrandMark size="md" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-xl font-semibold tracking-tight text-borravino-800">
              {STORE_NAME}
            </span>
            <span className="hidden truncate text-[11px] font-medium tracking-wide text-kraft-600 sm:block">
              Productos Regionales del Norte
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          className="relative inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-borravino-200 bg-borravino-50 px-3.5 text-sm font-semibold text-borravino-800 transition-colors hover:bg-borravino-100"
          aria-label="Abrir carrito de pedido"
        >
          <ShoppingBag className="h-4 w-4 text-borravino-700" />
          <span className="hidden sm:inline">Pedido</span>
          {isHydrated && totalItems > 0 ? (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-borravino-700 px-1.5 text-[11px] font-bold text-white tabular-nums">
              {totalItems}
            </span>
          ) : null}
        </button>
      </div>
    </header>
  );
}
