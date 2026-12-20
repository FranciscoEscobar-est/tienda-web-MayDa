"use client";

import React, { useMemo, useState } from "react";
import { Loader2, TrendingUp, AlertCircle, ArrowRight } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { createClient } from "@/lib/supabase/client";
import { calculateAdjustedPrice, formatPrice } from "@/lib/utils/format";
import type { Categoria, Producto } from "@/types/database";

interface BulkPriceModalProps {
  open: boolean;
  onClose: () => void;
  categorias: Categoria[];
  productos: Producto[];
  onApplied: (affectedCount: number, percentage: number) => Promise<void>;
}

const ROUNDING_OPTIONS = [
  { value: 1, label: "Sin redondeo extra ($1)" },
  { value: 10, label: "Múltiplo de $10" },
  { value: 50, label: "Múltiplo de $50" },
  { value: 100, label: "Múltiplo de $100" },
  { value: 500, label: "Múltiplo de $500" },
];

export function BulkPriceModal({
  open,
  onClose,
  categorias,
  productos,
  onApplied,
}: BulkPriceModalProps) {
  const [targetCategory, setTargetCategory] = useState<string>("all");
  const [percentageStr, setPercentageStr] = useState<string>("10");
  const [roundingStep, setRoundingStep] = useState<number>(50);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const percentage = Number(percentageStr);
  const validPercentage =
    Number.isFinite(percentage) && percentage !== 0 && percentage >= -99;

  const affectedProducts = useMemo(() => {
    if (targetCategory === "all") return productos;
    return productos.filter((p) => p.categoria_id === targetCategory);
  }, [productos, targetCategory]);

  const previewItems = useMemo(() => {
    return affectedProducts.slice(0, 4).map((p) => ({
      id: p.id,
      nombre: p.nombre,
      antes: Number(p.precio),
      despues: validPercentage
        ? calculateAdjustedPrice(Number(p.precio), percentage, roundingStep)
        : Number(p.precio),
    }));
  }, [affectedProducts, percentage, roundingStep, validPercentage]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validPercentage) {
      setError("Ingresá un porcentaje válido distinto de 0 (mínimo -99%).");
      return;
    }

    if (affectedProducts.length === 0) {
      setError("No hay productos en la selección elegida.");
      return;
    }

    setApplying(true);
    const supabase = createClient();

    try {
      const { data: rpcCount, error: rpcError } = await supabase.rpc(
        "actualizar_precios_masivo",
        {
          p_porcentaje: percentage,
          p_categoria_id: targetCategory === "all" ? null : targetCategory,
          p_redondeo: roundingStep,
        }
      );

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      const count =
        typeof rpcCount === "number" ? rpcCount : affectedProducts.length;
      await onApplied(count, percentage);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron actualizar los precios. Verificá que la función RPC esté creada en Supabase."
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Actualización masiva de precios"
      subtitle="Aplicá un aumento o descuento porcentual con redondeo automático."
    >
      <form onSubmit={handleApply} className="space-y-4">
        <div>
          <label
            htmlFor="bulk-category"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Aplicar a
          </label>
          <select
            id="bulk-category"
            value={targetCategory}
            onChange={(e) => setTargetCategory(e.target.value)}
            className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
          >
            <option value="all">
              Todos los productos ({productos.length})
            </option>
            {categorias.map((cat) => {
              const count = productos.filter(
                (p) => p.categoria_id === cat.id
              ).length;
              return (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bulk-percent"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Porcentaje (%)
            </label>
            <input
              id="bulk-percent"
              type="number"
              step="0.5"
              min="-99"
              max="500"
              required
              value={percentageStr}
              onChange={(e) => setPercentageStr(e.target.value)}
              placeholder="Ej: 10 o -15"
              className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink tabular-nums focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-ink-muted">
              Positivo aumenta (+10), negativo descuenta (-15).
            </p>
          </div>

          <div>
            <label
              htmlFor="bulk-round"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Redondear a
            </label>
            <select
              id="bulk-round"
              value={roundingStep}
              onChange={(e) => setRoundingStep(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
            >
              {ROUNDING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Vista previa rápida */}
        <div className="rounded-2xl border border-kraft-200 bg-kraft-50 p-3.5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-kraft-700">
            <TrendingUp className="h-3.5 w-3.5" />
            Vista previa ({affectedProducts.length}{" "}
            {affectedProducts.length === 1 ? "producto" : "productos"})
          </p>
          {previewItems.length === 0 ? (
            <p className="text-xs text-ink-muted">
              No hay productos para mostrar en esta selección.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {previewItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate font-medium text-ink">
                    {item.nombre}
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                    <span className="text-ink-muted line-through">
                      {formatPrice(item.antes)}
                    </span>
                    <ArrowRight className="h-3 w-3 text-kraft-600" />
                    <span className="font-bold text-borravino-700">
                      {formatPrice(item.despues)}
                    </span>
                  </span>
                </li>
              ))}
              {affectedProducts.length > 4 ? (
                <li className="pt-0.5 text-[11px] text-ink-muted">
                  ...y {affectedProducts.length - 4} productos más.
                </li>
              ) : null}
            </ul>
          )}
        </div>

        {error ? (
          <div className="flex items-start gap-2 rounded-xl border border-borravino-200 bg-borravino-50 px-3 py-2.5 text-xs font-medium text-borravino-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={applying}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-kraft-300 bg-white px-4 text-sm font-medium text-ink hover:bg-kraft-100 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={applying || !validPercentage || affectedProducts.length === 0}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-borravino-700 px-5 text-sm font-semibold text-white hover:bg-borravino-800 disabled:opacity-60"
          >
            {applying ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Aplicar {validPercentage ? (percentage > 0 ? `+${percentage}%` : `${percentage}%`) : ""}
          </button>
        </div>
      </form>
    </Modal>
  );
}
