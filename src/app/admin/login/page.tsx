import React from "react";
import type { Metadata } from "next";
import { isSupabaseConfigured, STORE_NAME } from "@/lib/supabase/env";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: `Iniciar sesión | Panel Admin ${STORE_NAME}`,
};

export default function AdminLoginPage() {
  return <LoginForm supabaseReady={isSupabaseConfigured()} />;
}
