"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PackageSearch } from "lucide-react";
import type { Categoria, Producto } from "@/types/database";
import { useCart } from "@/context/CartContext";
import { SearchAndFilters } from "./SearchAndFilters";
import { ProductCard } from "./ProductCard";
import { CartFloatingBar } from "./CartFloatingBar";
import { CartDrawer } from "./CartDrawer";

interface StoreCatalogProps {
  categorias: Categoria[];
  productos: Producto[];
}

export function StoreCatalog({ categorias, productos }: StoreCatalogProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { syncWithCatalog } = useCart();

  // Keep cart prices/names aligned with live catalog and remove paused products.
  useEffect(() => {
    syncWithCatalog(productos);
  }, [productos, syncWithCatalog]);

  const categoryMap = useMemo(() => {
    return new Map(categorias.map((c) => [c.id, c.nombre]));
  }, [categorias]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return productos.filter((p) => {
      const matchesCategory =
        selectedCategoryId === "all" || p.categoria_id === selectedCategoryId;
      if (!matchesCategory) return false;
      if (!query) return true;
      const inName = p.nombre.toLowerCase().includes(query);
      const inDesc = (p.descripcion || "").toLowerCase().includes(query);
      return inName || inDesc;
    });
  }, [productos, selectedCategoryId, searchQuery]);

  return (
    <>
      <section className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-8">
        <SearchAndFilters
          categorias={categorias}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          resultCount={filteredProducts.length}
        />

        {productos.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-kraft-300 bg-surface px-6 py-16 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-kraft-100 text-kraft-600">
              <PackageSearch className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">
              Todavía no hay productos publicados
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-ink-muted">
              Cuando se carguen productos disponibles desde el panel de
              administración, aparecerán acá automáticamente.
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-kraft-300 bg-surface px-6 py-14 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-borravino-50 text-borravino-700">
              <PackageSearch className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-display text-lg font-semibold text-ink">
              No encontramos resultados
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Probá buscando otro término o seleccioná &ldquo;Todos&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategoryId("all");
              }}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-xl border border-borravino-200 bg-borravino-50 px-4 text-xs font-semibold text-borravino-800 hover:bg-borravino-100"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((producto) => (
              <ProductCard
                key={producto.id}
                producto={producto}
                categoryName={
                  producto.categoria_id
                    ? categoryMap.get(producto.categoria_id) ?? null
                    : null
                }
              />
            ))}
          </div>
        )}
      </section>

      <CartFloatingBar />
      <CartDrawer />
    </>
  );
}
