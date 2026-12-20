import React from "react";
import { Database, KeyRound, MessageCircle } from "lucide-react";
import { BrandMark } from "./BrandMark";

export function SetupBanner() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-12 text-center">
      <BrandMark size="lg" />
      <h1 className="mt-5 font-display text-3xl font-semibold text-borravino-800">
        Conectá Supabase para activar MayDa
      </h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
        La tienda está lista. Solo falta ejecutar el script SQL en tu proyecto
        de Supabase y completar el archivo <code className="rounded bg-kraft-100 px-1.5 py-0.5 text-borravino-700">.env.local</code>.
      </p>

      <div className="mt-8 grid w-full gap-3 text-left sm:grid-cols-3">
        <div className="rounded-2xl border border-kraft-200 bg-surface p-4">
          <Database className="h-5 w-5 text-borravino-700" />
          <p className="mt-2 text-sm font-semibold text-ink">1. Base de datos</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Ejecutá <code>supabase/schema.sql</code> en el SQL Editor.
          </p>
        </div>
        <div className="rounded-2xl border border-kraft-200 bg-surface p-4">
          <KeyRound className="h-5 w-5 text-borravino-700" />
          <p className="mt-2 text-sm font-semibold text-ink">2. Variables</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Copiá <code>.env.local.example</code> a <code>.env.local</code> con URL y clave.
          </p>
        </div>
        <div className="rounded-2xl border border-kraft-200 bg-surface p-4">
          <MessageCircle className="h-5 w-5 text-borravino-700" />
          <p className="mt-2 text-sm font-semibold text-ink">3. WhatsApp</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Cargá <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> (ej: 549387...).
          </p>
        </div>
      </div>
    </div>
  );
}
