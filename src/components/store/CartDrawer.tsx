"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  Store,
  Truck,
  Banknote,
  Landmark,
  Leaf,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils/format";
import {
  buildWhatsAppUrl,
  isWhatsAppConfigured,
} from "@/lib/utils/whatsapp";
import type { OrderFormData } from "@/types/database";

const INITIAL_FORM: OrderFormData = {
  nombre: "",
  modalidad: "retiro",
  direccion: "",
  metodoPago: "efectivo",
  notas: "",
};

export function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isDrawerOpen,
    closeDrawer,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart();

  const [form, setForm] = useState<OrderFormData>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [sentFeedback, setSentFeedback] = useState(false);

  const whatsAppReady = isWhatsAppConfigured();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Agregá al menos un producto para enviar tu pedido.");
      return;
    }

    if (!form.nombre.trim()) {
      setError("Por favor, ingresá tu nombre.");
      return;
    }

    if (form.modalidad === "envio" && !form.direccion.trim()) {
      setError("Por favor, indicá la dirección para el envío a domicilio.");
      return;
    }

    if (!whatsAppReady) {
      setError(
        "El número de WhatsApp del negocio todavía no está configurado en .env.local (NEXT_PUBLIC_WHATSAPP_NUMBER)."
      );
      return;
    }

    const url = buildWhatsAppUrl(items, totalPrice, form);
    window.open(url, "_blank", "noopener,noreferrer");
    setSentFeedback(true);
    window.setTimeout(() => setSentFeedback(false), 4500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-borravino-900/50 backdrop-blur-[2px] sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Resumen de tu pedido"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-kraft-200 bg-canvas shadow-2xl sm:h-full sm:max-h-full sm:max-w-md sm:rounded-none sm:border-t-0 sm:border-l animate-sheet-up sm:animate-drawer-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-kraft-200 bg-surface px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-borravino-50 text-borravino-700">
              <ShoppingBag className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-borravino-800">
                Tu pedido
              </h2>
              <p className="text-xs text-ink-muted">
                {totalItems === 0
                  ? "Carrito vacío"
                  : totalItems === 1
                    ? "1 producto seleccionado"
                    : `${totalItems} productos seleccionados`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-kraft-200 text-ink-muted transition-colors hover:bg-kraft-100 hover:text-borravino-700"
            aria-label="Cerrar carrito"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-kraft-100 text-kraft-600">
              <ShoppingBag className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink">
              Tu pedido está vacío
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
              Explorá el catálogo y tocá &ldquo;Agregar&rdquo; en los productos
              que quieras sumar.
            </p>
            <button
              type="button"
              onClick={closeDrawer}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-borravino-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-borravino-800"
            >
              Seguir viendo productos
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              {/* Lista de ítems */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-kraft-700 uppercase">
                    Detalle
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-borravino-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Vaciar
                  </button>
                </div>

                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-kraft-200 bg-surface p-2.5"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-kraft-100">
                      {item.imagen_url ? (
                        <Image
                          src={item.imagen_url}
                          alt={item.nombre}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-kraft-500">
                          <Leaf className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {item.nombre}
                      </p>
                      <p className="text-xs text-ink-muted tabular-nums">
                        {formatPrice(item.precio)} c/u
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-borravino-700 tabular-nums">
                        {formatPrice(item.precio * item.cantidad)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1 text-ink-muted/70 transition-colors hover:text-borravino-700"
                        aria-label={`Eliminar ${item.nombre}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="flex items-center gap-1 rounded-lg border border-kraft-200 bg-kraft-50 p-0.5">
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white text-borravino-800 hover:bg-borravino-50"
                          aria-label={`Restar uno de ${item.nombre}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-bold text-ink tabular-nums">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => addItem(item)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-borravino-700 text-white hover:bg-borravino-800"
                          aria-label={`Sumar uno de ${item.nombre}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Formulario de envío */}
              <div className="space-y-4 rounded-2xl border border-kraft-200 bg-surface p-4">
                <p className="text-xs font-semibold tracking-wider text-kraft-700 uppercase">
                  Datos para tu pedido
                </p>

                <div>
                  <label
                    htmlFor="order-nombre"
                    className="mb-1.5 block text-xs font-semibold text-ink"
                  >
                    Tu nombre <span className="text-borravino-700">*</span>
                  </label>
                  <input
                    id="order-nombre"
                    type="text"
                    required
                    value={form.nombre}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, nombre: e.target.value }))
                    }
                    placeholder="Ej: María González"
                    className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    Modalidad
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, modalidad: "retiro" }))
                      }
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        form.modalidad === "retiro"
                          ? "border-borravino-700 bg-borravino-50 text-borravino-800"
                          : "border-kraft-200 bg-white text-ink-muted hover:bg-kraft-50"
                      }`}
                    >
                      <Store className="h-3.5 w-3.5" />
                      Retiro en local
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, modalidad: "envio" }))
                      }
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        form.modalidad === "envio"
                          ? "border-borravino-700 bg-borravino-50 text-borravino-800"
                          : "border-kraft-200 bg-white text-ink-muted hover:bg-kraft-50"
                      }`}
                    >
                      <Truck className="h-3.5 w-3.5" />
                      Envío a domicilio
                    </button>
                  </div>
                </div>

                {form.modalidad === "envio" ? (
                  <div className="animate-slide-up">
                    <label
                      htmlFor="order-direccion"
                      className="mb-1.5 block text-xs font-semibold text-ink"
                    >
                      Dirección de entrega{" "}
                      <span className="text-borravino-700">*</span>
                    </label>
                    <input
                      id="order-direccion"
                      type="text"
                      required
                      value={form.direccion}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          direccion: e.target.value,
                        }))
                      }
                      placeholder="Calle, número, barrio / referencia"
                      className="h-10 w-full rounded-xl border border-kraft-300 bg-canvas px-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
                    />
                  </div>
                ) : null}

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-ink">
                    Método de pago
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, metodoPago: "efectivo" }))
                      }
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        form.metodoPago === "efectivo"
                          ? "border-borravino-700 bg-borravino-50 text-borravino-800"
                          : "border-kraft-200 bg-white text-ink-muted hover:bg-kraft-50"
                      }`}
                    >
                      <Banknote className="h-3.5 w-3.5" />
                      Efectivo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          metodoPago: "transferencia",
                        }))
                      }
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        form.metodoPago === "transferencia"
                          ? "border-borravino-700 bg-borravino-50 text-borravino-800"
                          : "border-kraft-200 bg-white text-ink-muted hover:bg-kraft-50"
                      }`}
                    >
                      <Landmark className="h-3.5 w-3.5" />
                      Transferencia
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-notas"
                    className="mb-1.5 block text-xs font-semibold text-ink"
                  >
                    Notas adicionales{" "}
                    <span className="font-normal text-ink-muted">
                      (opcional)
                    </span>
                  </label>
                  <textarea
                    id="order-notas"
                    rows={2}
                    value={form.notas}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, notas: e.target.value }))
                    }
                    placeholder="Ej: horario preferido, aclaraciones..."
                    className="w-full resize-none rounded-xl border border-kraft-300 bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
                  />
                </div>
              </div>

              {error ? (
                <div className="flex items-start gap-2 rounded-xl border border-borravino-200 bg-borravino-50 px-3.5 py-2.5 text-xs font-medium text-borravino-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-borravino-700" />
                  <span>{error}</span>
                </div>
              ) : null}

              {sentFeedback ? (
                <div className="rounded-xl border border-kraft-300 bg-kraft-100 px-3.5 py-2.5 text-xs font-medium text-ink">
                  Abrimos WhatsApp con el detalle de tu pedido. Si necesitás,
                  podés volver a enviarlo o ajustar cantidades.
                </div>
              ) : null}
            </div>

            {/* Footer fijo con total y botón WhatsApp */}
            <div className="border-t border-kraft-200 bg-surface px-5 py-4 shadow-[0_-4px_20px_rgba(44,31,26,0.06)]">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink-muted">
                  Total estimado
                </span>
                <span className="font-display text-2xl font-semibold text-borravino-800 tabular-nums">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-borravino-700 px-4 text-sm font-semibold text-white shadow-md shadow-borravino-900/15 transition-colors hover:bg-borravino-800 active:scale-[0.99]"
              >
                <MessageCircle className="h-5 w-5" />
                Enviar pedido por WhatsApp
              </button>
              <p className="mt-2 text-center text-[11px] text-ink-muted">
                Se abrirá WhatsApp con tu pedido listo para confirmar.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
