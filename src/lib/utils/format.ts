const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return arsFormatter.format(safe);
}

export function roundToStep(value: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  return Math.max(0, Math.round(value / safeStep) * safeStep);
}

export function calculateAdjustedPrice(
  currentPrice: number,
  percentage: number,
  roundingStep: number
): number {
  const adjusted = currentPrice * (1 + percentage / 100);
  return roundToStep(adjusted, roundingStep);
}

export function extractStoragePath(publicUrl: string | null): string | null {
  if (!publicUrl) return null;
  const marker = "/storage/v1/object/public/productos/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0]);
}
