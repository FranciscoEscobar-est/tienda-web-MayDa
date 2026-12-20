import React, { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, STORE_NAME } from "@/lib/supabase/env";
import { AdminNavbar } from "@/components/admin/AdminNavbar";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { SetupBanner } from "@/components/ui/SetupBanner";
import type { Categoria } from "@/types/database";

export const metadata: Metadata = {
  title: `Categorías | Panel Admin ${STORE_NAME}`,
};

function CategoriesSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-8 sm:px-6">
      <div className="h-9 w-48 animate-pulse rounded-xl bg-kraft-200/70" />
      <div className="h-24 animate-pulse rounded-2xl bg-surface" />
      <div className="h-56 animate-pulse rounded-2xl bg-surface" />
    </div>
  );
}

async function AdminCategoriesLoader() {
  await connection();

  if (!isSupabaseConfigured()) {
    return <SetupBanner />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const [categoriasRes, productosRes] = await Promise.all([
    supabase
      .from("categorias")
      .select("id, nombre, orden, created_at")
      .order("orden", { ascending: true })
      .order("nombre", { ascending: true }),
    supabase.from("productos").select("categoria_id"),
  ]);

  const categorias = (categoriasRes.data ?? []) as Categoria[];
  const productCounts: Record<string, number> = {};
  for (const row of productosRes.data ?? []) {
    if (row.categoria_id) {
      productCounts[row.categoria_id] =
        (productCounts[row.categoria_id] ?? 0) + 1;
    }
  }

  return (
    <>
      <AdminNavbar userEmail={user.email} />
      <main className="flex-1">
        <CategoryManager
          initialCategorias={categorias}
          productCounts={productCounts}
        />
      </main>
    </>
  );
}

export default function AdminCategoriasPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Suspense fallback={<CategoriesSkeleton />}>
        <AdminCategoriesLoader />
      </Suspense>
    </div>
  );
}
