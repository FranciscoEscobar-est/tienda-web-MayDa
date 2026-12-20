import React from "react";
import { Leaf, MessageCircle, MapPin } from "lucide-react";
import { STORE_NAME } from "@/lib/supabase/env";

export function StoreHero() {
  return (
    <section className="relative overflow-hidden bg-borravino-800 text-white">
      {/* Sutil iluminación cálida y motivo botánico artesanal */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 85% 20%, rgba(194, 162, 122, 0.24), transparent 48%), radial-gradient(circle at 12% 85%, rgba(142, 46, 74, 0.48), transparent 52%)",
        }}
        aria-hidden="true"
      />
      <svg
        className="pointer-events-none absolute -right-8 -bottom-10 h-56 w-56 text-kraft-300/18 sm:right-6 sm:h-72 sm:w-72"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M100 186C100 128 100 72 100 22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M100 132C68 132 42 110 38 74C68 74 96 96 100 132Z"
          fill="currentColor"
        />
        <path
          d="M100 100C132 100 158 78 162 42C132 42 104 64 100 100Z"
          fill="currentColor"
          fillOpacity="0.72"
        />
        <path
          d="M100 72C78 72 60 56 58 32C78 32 97 48 100 72Z"
          fill="currentColor"
          fillOpacity="0.55"
        />
        <circle cx="62" cy="148" r="10" fill="currentColor" fillOpacity="0.35" />
        <circle cx="142" cy="136" r="14" fill="currentColor" fillOpacity="0.28" />
      </svg>

      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-kraft-200 uppercase">
          <MapPin className="h-3.5 w-3.5" />
          Norte Argentino
        </p>

        <h1 className="mt-2.5 max-w-2xl font-display text-3xl leading-[1.12] font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Sabores auténticos de nuestra tierra, directo a tu mesa
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-kraft-100/90 sm:text-base">
          Frutos secos seleccionados, hierbas serranas y especias regionales de{" "}
          {STORE_NAME}. Elegí tus productos y confirmá tu pedido en segundos por
          WhatsApp.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-kraft-200 sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Leaf className="h-4 w-4 text-kraft-300" />
            Calidad artesanal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle className="h-4 w-4 text-kraft-300" />
            Pedido sin registro por WhatsApp
          </span>
        </div>
      </div>
    </section>
  );
}
