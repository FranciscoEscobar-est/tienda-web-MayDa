"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Package, Tags, ExternalLink, LogOut, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { createClient } from "@/lib/supabase/client";
import { STORE_NAME } from "@/lib/supabase/env";

interface AdminNavbarProps {
  userEmail?: string;
}

export function AdminNavbar({ userEmail }: AdminNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const navItems = [
    { href: "/admin", label: "Productos", icon: Package },
    { href: "/admin/categorias", label: "Categorías", icon: Tags },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-kraft-200 bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <div className="leading-tight">
              <span className="block font-display text-lg font-semibold text-borravino-800">
                {STORE_NAME}
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-kraft-600 uppercase">
                Panel Admin
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Menú administración">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? "bg-borravino-700 text-white"
                      : "text-ink-muted hover:bg-kraft-100 hover:text-borravino-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {userEmail ? (
            <span className="hidden max-w-[180px] truncate text-xs text-ink-muted md:inline">
              {userEmail}
            </span>
          ) : null}

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-kraft-300 bg-white px-3 text-xs font-semibold text-kraft-700 transition-colors hover:bg-kraft-100 hover:text-borravino-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ver tienda</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-borravino-200 bg-borravino-50 px-3 text-xs font-semibold text-borravino-800 transition-colors hover:bg-borravino-100 disabled:opacity-60"
            aria-label="Cerrar sesión"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
