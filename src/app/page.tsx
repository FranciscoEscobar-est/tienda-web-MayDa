import React, { Suspense } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, STORE_NAME } from "@/lib/supabase/env";
import { StoreHeader } from "@/components/store/StoreHeader";
import { StoreHero } from "@/components/store/StoreHero";
import { StoreCatalog } from "@/components/store/StoreCatalog";
import { SetupBanner } from "@/components/ui/SetupBanner";
import type { Categoria, Producto } from "@/types/database";

function CatalogSkeleton() {
  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-20 sm:px-6 sm:pt-8">
      <div className="h-11 w-full max-w-md animate-pulse rounded-2xl bg-kraft-200/60" />
      <div className="mt-4 flex gap-2 overflow-hidden">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-kraft-200/60"
          />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div
            key={n}
            className="overflow-hidden rounded-2xl border border-kraft-200 bg-surface"
          >
            <div className="aspect-[4/3] animate-pulse bg-kraft-100" />
            <div className="space-y-2.5 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-kraft-200/70" />
              <div className="h-3 w-full animate-pulse rounded bg-kraft-100" />
              <div className="h-5 w-1/3 animate-pulse rounded bg-borravino-100" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-kraft-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

async function CatalogContent() {
  await connection();

  if (!isSupabaseConfigured()) {
    return <SetupBanner />;
  }

  const supabase = await createClient();

  const [categoriasRes, productosRes] = await Promise.all([
    supabase
      .from("categorias")
      .select("id, nombre, orden, created_at")
      .order("orden", { ascending: true })
      .order("nombre", { ascending: true }),
    supabase
      .from("productos")
      .select(
        "id, nombre, descripcion, precio, imagen_url, categoria_id, disponible, created_at"
      )
      .eq("disponible", true)
      .order("created_at", { ascending: false }),
  ]);

  if (categoriasRes.error || productosRes.error) {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-semibold text-borravino-800">
          No pudimos cargar el catálogo
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Revisá que el script <code>supabase/schema.sql</code> se haya
          ejecutado correctamente y que las variables de entorno sean válidas.
        </p>
      </section>
    );
  }

  const categorias = (categoriasRes.data ?? []) as Categoria[];
  const productos = (productosRes.data ?? []) as Producto[];

  return <StoreCatalog categorias={categorias} productos={productos} />;
}

async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <StoreHeader />
      <main className="flex flex-1 flex-col">
        <StoreHero />
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogContent />
        </Suspense>
      </main>
      <footer className="border-t border-kraft-200 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:px-6">
          <p>
            ©{" "}
            <Suspense fallback={null}>
              <CopyrightYear />
            </Suspense>{" "}
            {STORE_NAME} · Productos Regionales del Norte Argentino
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-kraft-200 px-3 py-1.5 font-medium text-kraft-700 transition-colors hover:border-borravino-200 hover:bg-borravino-50 hover:text-borravino-800"
          >
            <Lock className="h-3 w-3" />
            Panel Admin
          </Link>
        </div>
      </footer>
    </div>
  );
}
