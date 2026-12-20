"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { UploadCloud, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import { compressProductImage } from "@/lib/utils/image";

interface ImageUploaderProps {
  previewUrl: string | null;
  onFileReady: (file: File | null, localPreview: string | null) => void;
  onRemoveCurrent: () => void;
  disabled?: boolean;
}

export function ImageUploader({
  previewUrl,
  onFileReady,
  onRemoveCurrent,
  disabled = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [compressing, setCompressing] = useState(false);
  const [stats, setStats] = useState<{ before: number; after: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    if (!rawFile.type.startsWith("image/")) {
      setError("Seleccioná un archivo de imagen (JPG, PNG o WebP).");
      return;
    }

    setError(null);
    setCompressing(true);
    setStats(null);

    try {
      const { file, originalSizeKB, compressedSizeKB } =
        await compressProductImage(rawFile);
      const objectUrl = URL.createObjectURL(file);
      setStats({ before: originalSizeKB, after: compressedSizeKB });
      onFileReady(file, objectUrl);
    } catch {
      setError("No se pudo comprimir la imagen. Probá con otra foto.");
    } finally {
      setCompressing(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-ink">
          Foto del producto
        </label>
        <span className="text-[11px] text-ink-muted">
          Se comprime automáticamente (~200 KB)
        </span>
      </div>

      {previewUrl ? (
        <div className="relative overflow-hidden rounded-2xl border border-kraft-200 bg-kraft-50">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={previewUrl}
              alt="Vista previa del producto"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-kraft-200 bg-surface px-3 py-2">
            {stats ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-kraft-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-borravino-700" />
                Optimizada: {stats.before} KB → {stats.after} KB
              </span>
            ) : (
              <span className="text-[11px] text-ink-muted">Imagen actual</span>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={disabled || compressing}
                onClick={() => inputRef.current?.click()}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-kraft-300 bg-white px-2.5 text-xs font-medium text-ink hover:bg-kraft-100 disabled:opacity-50"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Cambiar
              </button>
              <button
                type="button"
                disabled={disabled || compressing}
                onClick={() => {
                  setStats(null);
                  onRemoveCurrent();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-borravino-200 bg-borravino-50 px-2.5 text-xs font-medium text-borravino-800 hover:bg-borravino-100 disabled:opacity-50"
                aria-label="Quitar imagen"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || compressing}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-kraft-300 bg-canvas px-4 py-8 text-center transition-colors hover:border-borravino-500 hover:bg-borravino-50/40 disabled:opacity-60"
        >
          {compressing ? (
            <>
              <Loader2 className="h-7 w-7 animate-spin text-borravino-700" />
              <span className="text-sm font-medium text-borravino-800">
                Optimizando imagen...
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-kraft-100 text-kraft-700">
                <UploadCloud className="h-5 w-5" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-ink">
                  Tocá para subir una imagen
                </span>
                <span className="block text-xs text-ink-muted">
                  JPG, PNG o WebP · Se convierte a WebP liviano
                </span>
              </div>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {error ? (
        <p className="text-xs font-medium text-borravino-700">{error}</p>
      ) : null}
    </div>
  );
}
