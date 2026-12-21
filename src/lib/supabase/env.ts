export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "MayDa";

export const SUPABASE_BUCKET = "productos";

export function getSupabaseKey(): string | undefined {
  // Acepta tanto la clave legacy "anon public" como la nueva
  // "publishable key" (sb_publishable_...): ambas son públicas y válidas.
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  );
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = getSupabaseKey();

  if (!url || !key) return false;
  if (url.includes("TU-PROYECTO") || key.includes("tu_anon")) return false;

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = getSupabaseKey();

  if (!url || !anonKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL y/o NEXT_PUBLIC_SUPABASE_ANON_KEY (o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)."
    );
  }

  return { url, anonKey };
}
