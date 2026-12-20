"use client";

import React from "react";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils/format";

export function CartFloatingBar() {
  const { totalItems, totalPrice, isHydrated, isDrawerOpen, openDrawer } =
    useCart();

  if (!isHydrated || totalItems === 0 || isDrawerOpen) return null;

  return (
    <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-40 px-4 pb-4 sm:px-6 sm:pb-6">
      <div className="mx-auto max-w-lg">
        <button
          type="button"
          onClick={openDrawer}
          className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-2xl border border-borravino-600/30 bg-borravino-800 px-4 py-3.5 text-white shadow-xl shadow-borravino-900/25 transition-transform hover:bg-borravino-700 active:scale-[0.99] animate-slide-up"
        >
          <div className="flex items-center gap-3">
            <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-kraft-200">
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-kraft-300 px-1 text-[11px] font-bold text-borravino-900 tabular-nums">
                {totalItems}
              </span>
            </span>
            <div className="text-left leading-tight">
              <span className="block text-sm font-semibold">Ver mi pedido</span>
              <span className="block text-xs text-kraft-200">
                {totalItems === 1 ? "1 producto" : `${totalItems} productos`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-base font-bold text-white tabular-nums">
              {formatPrice(totalPrice)}
            </span>
            <ChevronRight className="h-4 w-4 text-kraft-200" />
          </div>
        </button>
      </div>
    </div>
  );
}
