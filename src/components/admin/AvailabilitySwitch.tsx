"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface AvailabilitySwitchProps {
  checked: boolean;
  loading?: boolean;
  onChange: () => void;
  productName: string;
}

export function AvailabilitySwitch({
  checked,
  loading = false,
  onChange,
  productName,
}: AvailabilitySwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Marcar ${productName} como ${checked ? "pausado" : "disponible"}`}
      disabled={loading}
      onClick={onChange}
      className="inline-flex items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-borravino-500 disabled:opacity-70"
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked ? "bg-borravino-700" : "bg-kraft-300"
        }`}
      >
        <span
          className={`inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow-xs transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin text-borravino-700" />
          ) : null}
        </span>
      </span>
      <span
        className={`text-xs font-semibold ${
          checked ? "text-borravino-800" : "text-ink-muted"
        }`}
      >
        {checked ? "Disponible" : "Pausado"}
      </span>
    </button>
  );
}
