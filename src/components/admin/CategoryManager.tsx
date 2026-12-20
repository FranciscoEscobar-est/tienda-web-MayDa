"use client";

import React, { useRef, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, Loader2, Tags } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import type { Categoria } from "@/types/database";

interface CategoryManagerProps {
  initialCategorias: Categoria[];
  productCounts: Record<string, number>;
}

export function CategoryManager({
  initialCategorias,
  productCounts,
}: CategoryManagerProps) {
  const [categorias, setCategorias] = useState<Categoria[]>(initialCategorias);
  const [newName, setNewName] = useState("");
  const [newOrden, setNewOrden] = useState<string>(
    String((initialCategorias[initialCategorias.length - 1]?.orden ?? 0) + 1)
  );
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editOrden, setEditOrden] = useState("0");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Categoria | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastIdRef = useRef(0);

  const notify = (type: "success" | "error", text: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, type, text });
  };

  const sortCategories = (list: Categoria[]) =>
    [...list].sort(
      (a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre, "es")
    );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      notify("error", "Ingresá un nombre para la categoría.");
      return;
    }

    const ordenNum = Number.isFinite(Number(newOrden)) ? Number(newOrden) : 0;
    setCreating(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("categorias")
      .insert({ nombre: trimmed, orden: ordenNum })
      .select()
      .single();

    setCreating(false);

    if (error) {
      notify("error", `No se pudo crear: ${error.message}`);
      return;
    }

    const created = data as Categoria;
    setCategorias((prev) => sortCategories([...prev, created]));
    setNewName("");
    setNewOrden(String(ordenNum + 1));
    notify("success", `Categoría "${created.nombre}" creada.`);
  };

  const startEdit = (cat: Categoria) => {
    setEditingId(cat.id);
    setEditName(cat.nombre);
    setEditOrden(String(cat.orden));
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      notify("error", "El nombre no puede estar vacío.");
      return;
    }

    const ordenNum = Number.isFinite(Number(editOrden)) ? Number(editOrden) : 0;
    setSavingEdit(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("categorias")
      .update({ nombre: trimmed, orden: ordenNum })
      .eq("id", id)
      .select()
      .single();

    setSavingEdit(false);

    if (error) {
      notify("error", `No se pudo actualizar: ${error.message}`);
      return;
    }

    const updated = data as Categoria;
    setCategorias((prev) =>
      sortCategories(prev.map((c) => (c.id === id ? updated : c)))
    );
    setEditingId(null);
    notify("success", `Categoría "${updated.nombre}" actualizada.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("categorias")
      .delete()
      .eq("id", deleteTarget.id);

    setDeleting(false);

    if (error) {
      notify("error", `No se pudo eliminar: ${error.message}`);
      return;
    }

    setCategorias((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    notify("success", `Categoría "${deleteTarget.nombre}" eliminada.`);
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-borravino-800 sm:text-3xl">
          Categorías
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Organizá los filtros que ven tus clientes en el catálogo (se ordenan
          de menor a mayor número de orden).
        </p>
      </div>

      {/* Alta rápida */}
      <form
        onSubmit={handleCreate}
        className="mt-6 grid gap-3 rounded-2xl border border-kraft-200 bg-surface p-4 shadow-2xs sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-6">
          <label
            htmlFor="new-cat-name"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Nombre de la categoría
          </label>
          <input
            id="new-cat-name"
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ej: Frutos Secos, Hierbas Serranas..."
            className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <label
            htmlFor="new-cat-order"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Orden
          </label>
          <input
            id="new-cat-order"
            type="number"
            value={newOrden}
            onChange={(e) => setNewOrden(e.target.value)}
            className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink tabular-nums focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-borravino-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-borravino-800 disabled:opacity-60 sm:col-span-3"
        >
          {creating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Agregar
        </button>
      </form>

      {/* Lista */}
      {categorias.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-dashed border-kraft-300 bg-surface px-6 py-14 text-center">
          <Tags className="h-8 w-8 text-kraft-500" />
          <p className="mt-3 font-display text-lg font-semibold text-ink">
            Todavía no hay categorías
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Creá categorías como &ldquo;Frutos Secos&rdquo;, &ldquo;Hierbas
            Serranas&rdquo; o &ldquo;Especias&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-2xl border border-kraft-200 bg-surface shadow-2xs">
          <ul className="divide-y divide-kraft-100">
            {categorias.map((cat) => {
              const isEditing = editingId === cat.id;
              const prodCount = productCounts[cat.id] ?? 0;

              return (
                <li
                  key={cat.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                >
                  {isEditing ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Editar nombre"
                        className="h-9 min-w-[160px] flex-1 rounded-lg border border-borravino-400 bg-canvas px-3 text-sm text-ink focus:outline-none"
                      />
                      <input
                        type="number"
                        value={editOrden}
                        onChange={(e) => setEditOrden(e.target.value)}
                        aria-label="Editar orden"
                        className="h-9 w-20 rounded-lg border border-kraft-300 bg-canvas px-2.5 text-sm text-ink tabular-nums focus:outline-none"
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={savingEdit}
                          onClick={() => handleSaveEdit(cat.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-borravino-700 text-white hover:bg-borravino-800 disabled:opacity-60"
                          aria-label="Guardar cambios"
                        >
                          {savingEdit ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-kraft-300 text-ink-muted hover:bg-kraft-100"
                          aria-label="Cancelar edición"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-kraft-100 text-xs font-bold text-kraft-700 tabular-nums">
                          {cat.orden}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">
                            {cat.nombre}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {prodCount === 1
                              ? "1 producto asociado"
                              : `${prodCount} productos asociados`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-kraft-200 bg-white px-2.5 text-xs font-medium text-ink hover:bg-kraft-100"
                        >
                          <Pencil className="h-3.5 w-3.5 text-kraft-700" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-borravino-200 bg-borravino-50 text-borravino-700 hover:bg-borravino-100"
                          aria-label={`Eliminar ${cat.nombre}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Eliminar categoría"
        description={`¿Seguro que querés eliminar "${deleteTarget?.nombre ?? ""}"? Los productos que pertenezcan a esta categoría no se borrarán (quedarán como "Sin categoría").`}
        confirmLabel="Sí, eliminar"
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
