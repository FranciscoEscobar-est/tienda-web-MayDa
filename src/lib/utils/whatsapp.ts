import type { CartItem, OrderFormData } from "@/types/database";
import { STORE_NAME } from "@/lib/supabase/env";
import { formatPrice } from "./format";

export function normalizeWhatsAppNumber(raw?: string): string {
  return (raw || "").replace(/\D/g, "");
}

export function getWhatsAppNumber(): string {
  return normalizeWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
}

export function isWhatsAppConfigured(): boolean {
  const digits = getWhatsAppNumber();
  return digits.length >= 10 && !digits.includes("X");
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  total: number,
  form: OrderFormData
): string {
  const lines: string[] = [];

  lines.push(`*Nuevo pedido - ${STORE_NAME}*`);
  lines.push("");
  lines.push("*Detalle del pedido:*");

  for (const item of items) {
    const subtotal = item.precio * item.cantidad;
    lines.push(
      `• ${item.cantidad}x ${item.nombre} — ${formatPrice(subtotal)} (${formatPrice(item.precio)} c/u)`
    );
  }

  lines.push("");
  lines.push(`*Total estimado: ${formatPrice(total)}*`);
  lines.push("");
  lines.push("*Datos del cliente:*");
  lines.push(`• Nombre: ${form.nombre.trim()}`);
  lines.push(
    `• Modalidad: ${
      form.modalidad === "envio" ? "Envío a domicilio" : "Retiro en local"
    }`
  );

  if (form.modalidad === "envio" && form.direccion.trim()) {
    lines.push(`• Dirección: ${form.direccion.trim()}`);
  }

  lines.push(
    `• Pago: ${form.metodoPago === "transferencia" ? "Transferencia" : "Efectivo"}`
  );

  if (form.notas.trim()) {
    lines.push(`• Notas: ${form.notas.trim()}`);
  }

  lines.push("");
  lines.push("¡Muchas gracias!");

  return lines.join("\n");
}

export function buildWhatsAppUrl(
  items: CartItem[],
  total: number,
  form: OrderFormData
): string {
  const phone = getWhatsAppNumber();
  const message = buildWhatsAppOrderMessage(items, total, form);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
