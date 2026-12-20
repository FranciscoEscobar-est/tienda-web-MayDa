"use client";

import React from "react";
import { Search, X } from "lucide-react";
import type { Categoria } from "@/types/database";

interface SearchAndFiltersProps {
  categorias: Categoria[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  resultCount: number;
}

export function SearchAndFilters({
  categorias,
  selectedCategoryId,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  resultCount,
}: SearchAndFiltersProps) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-kraft-600"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar frutos secos, hierbas, especias..."
            className="h-11 w-full rounded-2xl border border-kraft-300/80 bg-surface pr-10 pl-10 text-sm text-ink placeholder:text-ink-muted/75 shadow-2xs transition-colors focus:border-borravino-600 focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-kraft-100 hover:text-borravino-700"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <p className="text-xs font-medium text-ink-muted sm:text-right">
          {resultCount === 1
            ? "1 producto disponible"
            : `${resultCount} productos disponibles`}
        </p>
      </div>

      {categorias.length > 0 ? (
        <div
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          role="tablist"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === "all"}
            onClick={() => onSelectCategory("all")}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
              selectedCategoryId === "all"
                ? "border-borravino-700 bg-borravino-700 text-white shadow-xs"
                : "border-kraft-300 bg-surface text-kraft-700 hover:border-kraft-400 hover:bg-kraft-100"
            }`}
          >
            Todos
          </button>
          {categorias.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "border-borravino-700 bg-borravino-700 text-white shadow-xs"
                    : "border-kraft-300 bg-surface text-kraft-700 hover:border-kraft-400 hover:bg-kraft-100"
                }`}
              >
                {cat.nombre}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
