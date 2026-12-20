"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Percent,
  Leaf,
  Package,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SUPABASE_BUCKET } from "@/lib/supabase/env";
import { extractStoragePath, formatPrice } from "@/lib/utils/format";
import { AvailabilitySwitch } from "./AvailabilitySwitch";
import { ProductFormModal } from "./ProductFormModal";
import { BulkPriceModal } from "./BulkPriceModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import type { Categoria, Producto } from "@/types/database";

interface AdminProductsViewProps {
  initialProductos: Producto[];
  categorias: Categoria[];
}

export function AdminProductsView({
  initialProductos,
  categorias,
}: AdminProductsViewProps) {
  const [productos, setProductos] = useState<Producto[]>(initialProductos);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">(
    "all"
  );

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Producto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastIdRef = useRef(0);

  const notify = (type: "success" | "error", text: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, type, text });
  };

  const categoryMap = useMemo(
    () => new Map(categorias.map((c) => [c.id, c.nombre])),
    [categorias]
  );

  const counts = useMemo(() => {
    const active = productos.filter((p) => p.disponible).length;
    return {
      total: productos.length,
      active,
      paused: productos.length - active,
    };
  }, [productos]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return productos.filter((p) => {
      if (categoryFilter === "none" && p.categoria_id !== null) return false;
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "none" &&
        p.categoria_id !== categoryFilter
      ) {
        return false;
      }
      if (statusFilter === "active" && !p.disponible) return false;
      if (statusFilter === "paused" && p.disponible) return false;
      if (q) {
        const matchName = p.nombre.toLowerCase().includes(q);
        const matchDesc = (p.descripcion || "").toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [productos, searchQuery, categoryFilter, statusFilter]);

  const reloadProductos = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("productos")
      .select(
        "id, nombre, descripcion, precio, imagen_url, categoria_id, disponible, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      notify("error", "No se pudo recargar la lista de productos.");
      return;
    }
    setProductos((data ?? []) as Producto[]);
  };

  const handleToggleDisponible = async (producto: Producto) => {
    const nextValue = !producto.disponible;
    setTogglingId(producto.id);
    // Optimistic update for snappy feedback.
    setProductos((prev) =>
      prev.map((p) =>
        p.id === producto.id ? { ...p, disponible: nextValue } : p
      )
    );

    const supabase = createClient();
    const { error } = await supabase
      .from("productos")
      .update({ disponible: nextValue })
      .eq("id", producto.id);

    setTogglingId(null);

    if (error) {
      // Revert on failure.
      setProductos((prev) =>
        prev.map((p) =>
          p.id === producto.id ? { ...p, disponible: !nextValue } : p
        )
      );
      notify("error", "No se pudo actualizar el estado del producto.");
      return;
    }

    notify(
      "success",
      nextValue
        ? `"${producto.nombre}" ahora está disponible en la tienda.`
        : `"${producto.nombre}" quedó pausado.`
    );
  };

  const handleSaved = (saved: Producto, isNew: boolean) => {
    if (isNew) {
      setProductos((prev) => [saved, ...prev]);
      notify("success", `Producto "${saved.nombre}" creado.`);
    } else {
      setProductos((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      notify("success", `Producto "${saved.nombre}" actualizado.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("productos")
      .delete()
      .eq("id", deleteTarget.id);

    if (error) {
      setDeleting(false);
      notify("error", `No se pudo eliminar: ${error.message}`);
      return;
    }

    // Best-effort Storage image cleanup.
    const storagePath = extractStoragePath(deleteTarget.imagen_url);
    if (storagePath) {
      await supabase.storage.from(SUPABASE_BUCKET).remove([storagePath]);
    }

    setProductos((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleting(false);
    setDeleteTarget(null);
    notify("success", `Producto "${deleteTarget.nombre}" eliminado.`);
  };

  const handleBulkApplied = async (count: number, percentage: number) => {
    await reloadProductos();
    const label = percentage > 0 ? `+${percentage}%` : `${percentage}%`;
    notify(
      "success",
      `Se actualizaron ${count} ${count === 1 ? "producto" : "productos"} (${label}).`
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Encabezado y acciones */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-borravino-800 sm:text-3xl">
            Productos
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Administrá tu catálogo, disponibilidad instantánea y precios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-kraft-300 bg-surface px-4 text-xs font-semibold text-kraft-800 transition-colors hover:bg-kraft-100 sm:text-sm"
          >
            <Percent className="h-4 w-4 text-borravino-700" />
            Ajuste masivo %
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-borravino-700 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-borravino-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Nuevo producto
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="rounded-2xl border border-kraft-200 bg-surface p-3.5 sm:p-4">
          <p className="text-[11px] font-semibold tracking-wider text-kraft-700 uppercase">
            Total
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-borravino-200/80 bg-borravino-50/70 p-3.5 sm:p-4">
          <p className="text-[11px] font-semibold tracking-wider text-borravino-700 uppercase">
            Disponibles
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-borravino-800 tabular-nums">
            {counts.active}
          </p>
        </div>
        <div className="rounded-2xl border border-kraft-200 bg-kraft-100/70 p-3.5 sm:p-4">
          <p className="text-[11px] font-semibold tracking-wider text-kraft-700 uppercase">
            Pausados
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-kraft-800 tabular-nums">
            {counts.paused}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="mt-5 grid gap-2.5 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-kraft-600" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar producto por nombre o descripción..."
            className="h-10 w-full rounded-xl border border-kraft-300 bg-surface pr-3 pl-10 text-sm text-ink focus:border-borravino-600 focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filtrar por categoría"
          className="h-10 rounded-xl border border-kraft-300 bg-surface px-3 text-sm text-ink focus:border-borravino-600 focus:ring-2 focus:ring-borravino-100 focus:outline-none sm:col-span-3"
        >
          <option value="all">Todas las categorías</option>
          <option value="none">Sin categoría</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | "active" | "paused")
          }
          aria-label="Filtrar por estado"
          className="h-10 rounded-xl border border-kraft-300 bg-surface px-3 text-sm text-ink focus:border-borravino-600 focus:ring-2 focus:ring-borravino-100 focus:outline-none sm:col-span-3"
        >
          <option value="all">Todos los estados</option>
          <option value="active">Solo disponibles</option>
          <option value="paused">Solo pausados</option>
        </select>
      </div>

      {/* Contenido: tabla desktop / tarjetas móvil */}
      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-kraft-300 bg-surface px-6 py-14 text-center">
          <Package className="h-8 w-8 text-kraft-500" />
          <p className="mt-3 font-display text-lg font-semibold text-ink">
            {productos.length === 0
              ? "Todavía no cargaste productos"
              : "No hay productos que coincidan con el filtro"}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {productos.length === 0
              ? "Creá el primero con el botón «Nuevo producto»."
              : "Probá limpiando el buscador o cambiando el estado."}
          </p>
        </div>
      ) : (
        <>
          {/* Vista móvil */}
          <div className="mt-5 space-y-3 md:hidden">
            {filtered.map((prod) => (
              <div
                key={prod.id}
                className="rounded-2xl border border-kraft-200 bg-surface p-3.5 shadow-2xs"
              >
                <div className="flex gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-kraft-100">
                    {prod.imagen_url ? (
                      <Image
                        src={prod.imagen_url}
                        alt={prod.nombre}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-kraft-500">
                        <Leaf className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-semibold text-ink">
                      {prod.nombre}
                    </p>
                    <p className="text-xs text-kraft-700">
                      {prod.categoria_id
                        ? categoryMap.get(prod.categoria_id) ?? "Sin categoría"
                        : "Sin categoría"}
                    </p>
                    <p className="mt-1 text-base font-bold text-borravino-700 tabular-nums">
                      {formatPrice(Number(prod.precio))}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-kraft-100 pt-3">
                  <AvailabilitySwitch
                    checked={prod.disponible}
                    loading={togglingId === prod.id}
                    productName={prod.nombre}
                    onChange={() => handleToggleDisponible(prod)}
                  />

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(prod);
                        setFormOpen(true);
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-kraft-200 text-kraft-700 hover:bg-kraft-100"
                      aria-label={`Editar ${prod.nombre}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(prod)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-borravino-200 text-borravino-700 hover:bg-borravino-50"
                      aria-label={`Eliminar ${prod.nombre}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Vista tabla desktop */}
          <div className="mt-5 hidden overflow-hidden rounded-2xl border border-kraft-200 bg-surface shadow-2xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-kraft-200 bg-kraft-50 text-xs font-semibold tracking-wider text-kraft-700 uppercase">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Categoría</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-kraft-100">
                  {filtered.map((prod) => (
                    <tr
                      key={prod.id}
                      className="transition-colors hover:bg-kraft-50/50"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-kraft-100">
                            {prod.imagen_url ? (
                              <Image
                                src={prod.imagen_url}
                                alt={prod.nombre}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-kraft-500">
                                <Leaf className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-ink">
                              {prod.nombre}
                            </p>
                            {prod.descripcion ? (
                              <p className="truncate text-xs text-ink-muted">
                                {prod.descripcion}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full border border-kraft-200 bg-kraft-50 px-2.5 py-0.5 text-xs font-medium text-kraft-700">
                          {prod.categoria_id
                            ? categoryMap.get(prod.categoria_id) ??
                              "Sin categoría"
                            : "Sin categoría"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-borravino-700 tabular-nums">
                        {formatPrice(Number(prod.precio))}
                      </td>
                      <td className="px-4 py-3">
                        <AvailabilitySwitch
                          checked={prod.disponible}
                          loading={togglingId === prod.id}
                          productName={prod.nombre}
                          onChange={() => handleToggleDisponible(prod)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(prod);
                              setFormOpen(true);
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-kraft-200 bg-white px-2.5 text-xs font-medium text-ink hover:bg-kraft-100"
                          >
                            <Pencil className="h-3.5 w-3.5 text-kraft-700" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-borravino-200 bg-borravino-50 text-borravino-700 hover:bg-borravino-100"
                            aria-label={`Eliminar ${prod.nombre}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <ProductFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        producto={editingProduct}
        categorias={categorias}
        onSaved={handleSaved}
      />

      <BulkPriceModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        categorias={categorias}
        productos={productos}
        onApplied={handleBulkApplied}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Eliminar producto"
        description={`¿Seguro que querés eliminar "${deleteTarget?.nombre ?? ""}"? Esta acción también borrará su foto del almacenamiento y no se puede deshacer.`}
        confirmLabel="Sí, eliminar"
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
