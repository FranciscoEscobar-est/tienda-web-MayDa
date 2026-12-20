"use client";

import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ImageUploader } from "./ImageUploader";
import { createClient } from "@/lib/supabase/client";
import { SUPABASE_BUCKET } from "@/lib/supabase/env";
import { generateStorageFileName } from "@/lib/utils/image";
import { extractStoragePath } from "@/lib/utils/format";
import type { Categoria, Producto } from "@/types/database";

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  producto: Producto | null;
  categorias: Categoria[];
  onSaved: (saved: Producto, isNew: boolean) => void;
}

export function ProductFormModal({
  open,
  onClose,
  producto,
  categorias,
  onSaved,
}: ProductFormModalProps) {
  if (!open) return null;

  return (
    <ProductFormModalInner
      key={producto?.id ?? "new"}
      open={open}
      onClose={onClose}
      producto={producto}
      categorias={categorias}
      onSaved={onSaved}
    />
  );
}

function ProductFormModalInner({
  open,
  onClose,
  producto,
  categorias,
  onSaved,
}: ProductFormModalProps) {
  const isEditing = Boolean(producto);

  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? "");
  const [precio, setPrecio] = useState(
    producto ? String(producto.precio) : ""
  );
  const [categoriaId, setCategoriaId] = useState<string>(
    producto?.categoria_id ?? categorias[0]?.id ?? ""
  );
  const [disponible, setDisponible] = useState(producto?.disponible ?? true);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(
    producto?.imagen_url ?? null
  );
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const handleFileReady = (file: File | null, preview: string | null) => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setPendingFile(file);
    setLocalPreview(preview);
    setRemoveExistingImage(false);
  };

  const handleRemoveCurrent = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setPendingFile(null);
    setLocalPreview(null);
    setCurrentImageUrl(null);
    setRemoveExistingImage(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = nombre.trim();
    const parsedPrice = Number(precio);

    if (!trimmedName) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Ingresá un precio válido (0 o mayor).");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    try {
      let nextImageUrl: string | null = removeExistingImage
        ? null
        : currentImageUrl;
      const oldStoragePath = extractStoragePath(producto?.imagen_url ?? null);
      let uploadedPath: string | null = null;

      if (pendingFile) {
        uploadedPath = generateStorageFileName(trimmedName);
        const { error: uploadError } = await supabase.storage
          .from(SUPABASE_BUCKET)
          .upload(uploadedPath, pendingFile, {
            cacheControl: "31536000",
            contentType: "image/webp",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Error al subir la imagen: ${uploadError.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from(SUPABASE_BUCKET)
          .getPublicUrl(uploadedPath);
        nextImageUrl = publicUrlData.publicUrl;
      }

      const payload = {
        nombre: trimmedName,
        descripcion: descripcion.trim(),
        precio: parsedPrice,
        categoria_id: categoriaId || null,
        disponible,
        imagen_url: nextImageUrl,
      };

      const { data, error: dbError } = isEditing && producto
        ? await supabase
            .from("productos")
            .update(payload)
            .eq("id", producto.id)
            .select()
            .single()
        : await supabase.from("productos").insert(payload).select().single();

      if (dbError) {
        if (uploadedPath) {
          await supabase.storage.from(SUPABASE_BUCKET).remove([uploadedPath]);
        }
        throw new Error(dbError.message);
      }

      // Clean up replaced or removed image in Storage (best-effort).
      if (oldStoragePath && (uploadedPath || removeExistingImage)) {
        await supabase.storage.from(SUPABASE_BUCKET).remove([oldStoragePath]);
      }

      onSaved(data as Producto, !isEditing);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar el producto."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Editar producto" : "Nuevo producto"}
      subtitle="Completá los datos del artículo. Las fotos se optimizan antes de subirse."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ImageUploader
          previewUrl={localPreview ?? currentImageUrl}
          onFileReady={handleFileReady}
          onRemoveCurrent={handleRemoveCurrent}
          disabled={saving}
        />

        <div>
          <label
            htmlFor="prod-nombre"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Nombre <span className="text-borravino-700">*</span>
          </label>
          <input
            id="prod-nombre"
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Nueces Mariposa x 250g"
            className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prod-precio"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Precio (ARS) <span className="text-borravino-700">*</span>
            </label>
            <input
              id="prod-precio"
              type="number"
              required
              min="0"
              step="any"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="4500"
              className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink tabular-nums focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-categoria"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Categoría
            </label>
            <select
              id="prod-categoria"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
            >
              <option value="">Sin categoría</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="prod-descripcion"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Descripción corta
          </label>
          <textarea
            id="prod-descripcion"
            rows={2}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej: Cosecha nueva de los Valles Calchaquíes, sin cáscara."
            className="w-full resize-none rounded-xl border border-kraft-300 bg-canvas px-3 py-2 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-kraft-200 bg-kraft-50 px-3.5 py-2.5">
          <div>
            <span className="block text-sm font-semibold text-ink">
              Visible en la tienda
            </span>
            <span className="block text-xs text-ink-muted">
              Si lo pausás, queda guardado pero no se muestra a clientes.
            </span>
          </div>
          <input
            type="checkbox"
            checked={disponible}
            onChange={(e) => setDisponible(e.target.checked)}
            className="h-4 w-4 rounded border-kraft-300 accent-borravino-700"
          />
        </label>

        {error ? (
          <div className="flex items-start gap-2 rounded-xl border border-borravino-200 bg-borravino-50 px-3 py-2.5 text-xs font-medium text-borravino-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-kraft-300 bg-white px-4 text-sm font-medium text-ink hover:bg-kraft-100 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-borravino-700 px-5 text-sm font-semibold text-white hover:bg-borravino-800 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isEditing ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
