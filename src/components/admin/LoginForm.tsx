"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { createClient } from "@/lib/supabase/client";
import { STORE_NAME } from "@/lib/supabase/env";

interface LoginFormProps {
  supabaseReady: boolean;
}

export function LoginForm({ supabaseReady }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabaseReady) {
      setError("Configurá las variables de Supabase en .env.local primero.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Correo o contraseña incorrectos. Verificá tus credenciales.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Ocurrió un error al iniciar sesión. Intentá nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-kraft-200 bg-surface p-6 shadow-lg shadow-borravino-900/5 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandMark size="lg" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-borravino-800">
            Acceso Administrador
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ingresá para gestionar el catálogo de {STORE_NAME}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Correo electrónico
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mayda.com"
              className="h-11 w-full rounded-xl border border-kraft-300 bg-canvas px-3.5 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-kraft-300 bg-canvas px-3.5 text-sm text-ink focus:border-borravino-600 focus:bg-white focus:ring-2 focus:ring-borravino-100 focus:outline-none"
            />
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-xl border border-borravino-200 bg-borravino-50 px-3 py-2.5 text-xs font-medium text-borravino-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-borravino-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-borravino-800 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Iniciar sesión
          </button>
        </form>

        <div className="mt-6 border-t border-kraft-100 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-kraft-700 transition-colors hover:text-borravino-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la tienda
          </Link>
        </div>
      </div>
    </div>
  );
}
