"use client";

import React from "react";
import Image from "next/image";
import { Plus, Minus, Leaf } from "lucide-react";
import type { Producto } from "@/types/database";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils/format";

interface ProductCardProps {
  producto: Producto;
  categoryName?: string | null;
}

export function ProductCard({ producto, categoryName }: ProductCardProps) {
  const { getItemQuantity, addItem, decrementItem, isHydrated } = useCart();
  const qty = isHydrated ? getItemQuantity(producto.id) : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-kraft-200 bg-surface shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-kraft-300 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-kraft-100">
        {producto.imagen_url ? (
          <Image
            src={producto.imagen_url}
            alt={producto.nombre}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-kraft-100 to-kraft-200/70 text-kraft-600">
            <Leaf className="h-7 w-7 opacity-70" />
            <span className="text-[10px] font-medium tracking-wider uppercase opacity-75">
              MayDa
            </span>
          </div>
        )}
        {categoryName ? (
          <span className="absolute top-2.5 left-2.5 max-w-[85%] truncate rounded-full border border-kraft-200/80 bg-surface/92 px-2.5 py-0.5 text-[10px] font-semibold text-kraft-700 backdrop-blur-xs sm:text-[11px]">
            {categoryName}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-display text-[15px] leading-snug font-semibold text-ink sm:text-base">
          {producto.nombre}
        </h3>

        {producto.descripcion ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
            {producto.descripcion}
          </p>
        ) : null}

        <div className="mt-auto flex flex-col gap-2.5 pt-3 sm:pt-4">
          <p className="text-base font-bold text-borravino-700 tabular-nums sm:text-lg">
            {formatPrice(Number(producto.precio))}
          </p>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(producto)}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-borravino-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-borravino-800 active:scale-[0.98] sm:h-10 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Agregar
            </button>
          ) : (
            <div className="flex h-9 items-center justify-between rounded-xl border border-borravino-700 bg-borravino-50 px-1 sm:h-10">
              <button
                type="button"
                onClick={() => decrementItem(producto.id)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-borravino-800 shadow-2xs transition-colors hover:bg-borravino-100 active:scale-95 sm:h-8 sm:w-8"
                aria-label={`Quitar una unidad de ${producto.nombre}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[2rem] text-center text-sm font-bold text-borravino-800 tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => addItem(producto)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-borravino-700 text-white shadow-2xs transition-colors hover:bg-borravino-800 active:scale-95 sm:h-8 sm:w-8"
                aria-label={`Agregar otra unidad de ${producto.nombre}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
