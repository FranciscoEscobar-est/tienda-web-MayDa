import React, { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, STORE_NAME } from "@/lib/supabase/env";
import { AdminNavbar } from "@/components/admin/AdminNavbar";
import { AdminProductsView } from "@/components/admin/AdminProductsView";
import { SetupBanner } from "@/components/ui/SetupBanner";
import type { Categoria, Producto } from "@/types/database";

export const metadata: Metadata = {
  title: `Productos | Panel Admin ${STORE_NAME}`,
};

function AdminSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <div className="h-9 w-48 animate-pulse rounded-xl bg-kraft-200/70" />
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-2xl bg-kraft-100" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-surface" />
    </div>
  );
}

async function AdminProductsLoader() {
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
    supabase
      .from("productos")
      .select(
        "id, nombre, descripcion, precio, imagen_url, categoria_id, disponible, created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  const categorias = (categoriasRes.data ?? []) as Categoria[];
  const productos = (productosRes.data ?? []) as Producto[];

  return (
    <>
      <AdminNavbar userEmail={user.email} />
      <main className="flex-1">
        <AdminProductsView
          initialProductos={productos}
          categorias={categorias}
        />
      </main>
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Suspense fallback={<AdminSkeleton />}>
        <AdminProductsLoader />
      </Suspense>
    </div>
  );
}
