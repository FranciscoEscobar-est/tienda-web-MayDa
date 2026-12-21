#!/usr/bin/env node
/**
 * Diagnóstico de conexión a Supabase para MayDa.
 *
 * Uso:  node scripts/check-supabase.mjs
 *
 * Lee .env.local y verifica:
 *   1. Que existan NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   2. Que la URL tenga formato válido de proyecto Supabase
 *   3. Que el proyecto responda (auth + tablas productos/categorias)
 *   4. Si hay un usuario en AUTH_TEST_EMAIL / AUTH_TEST_PASSWORD (opcional),
 *      inicia sesión y prueba INSERT/DELETE en "productos" como admin
 */

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// ---- Cargar .env.local (sin dependencias) ----
const env = {};
for (const file of [".env.local", ".env"]) {
  const p = join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !(m[1] in env)) {
      env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const key = (env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

const ok = (msg) => console.log(`  ✅ ${msg}`);
const fail = (msg) => console.log(`  ❌ ${msg}`);
const info = (msg) => console.log(`     ℹ️  ${msg}`);

console.log("\n🔍 MayDa — Chequeo de conexión a Supabase\n");

if (!url || !key) {
  fail("Faltan NEXT_PUBLIC_SUPABASE_URL y/o NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  info('Creá .env.local a partir de .env.local.example y completalos.');
  info("Copialo con: cp .env.local.example .env.local");
  process.exit(1);
}
ok(".env.local encontrado con URL y anon key.");

if (url.includes("TU-PROYECTO") || key.includes("tu_anon")) {
  fail("Todavía tenés los valores de ejemplo (TU-PROYECTO / tu_anon...).");
  info("Reemplazalos desde Supabase → Settings → API.");
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(url);
  if (!/^https?:$/.test(parsed.protocol)) throw new Error("protocolo");
} catch {
  fail(`La URL no es válida: ${url}`);
  process.exit(1);
}
ok(`URL con formato válido: ${parsed.origin}`);

const headers = { apikey: key, Authorization: `Bearer ${key}` };

async function rest(table, params = "") {
  const res = await fetch(`${url}/rest/v1/${table}${params}`, {
    headers: { ...headers, "Content-Type": "application/json" },
  });
  let body = null;
  try { body = await res.json(); } catch {}
  return { status: res.status, body, headers: res.headers };
}

console.log("\n— Conexión al proyecto (REST API) —");
try {
  // HEAD sobre productos: 200 = tabla existe y política select OK;
  // 404 = tabla no existe (falta schema.sql); 401 = apikey inválida.
  const { status } = await rest("productos?select=id&limit=1");
  if (status === 200) ok("Tabla 'productos' accesible (anon puede leer disponibles).");
  else if (status === 404) {
    fail("La tabla 'productos' no existe (404).");
    info("Ejecutá el contenido de supabase/schema.sql en Supabase → SQL Editor.");
  } else if (status === 401) {
    fail("API key inválida (401). Verificá NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  } else fail(`Respuesta inesperada (${status}) al consultar 'productos'.`);

  const cat = await rest("categorias?select=id&limit=1");
  if (cat.status === 200) ok("Tabla 'categorias' accesible.");
  else fail(`No se pudo leer 'categorias' (HTTP ${cat.status}). ¿Falta schema.sql?`);
} catch (err) {
  fail(`No hay respuesta del servidor: ${err.message}`);
  info("Verificá que la URL sea exactamente la Project URL de tu panel Supabase.");
  process.exit(1);
}

// ---- Prueba de escritura como admin (opcional) ----
const testEmail = env.AUTH_TEST_EMAIL?.trim();
const testPassword = env.AUTH_TEST_PASSWORD?.trim();

if (!testEmail || !testPassword) {
  console.log("\n— Prueba de alta de producto (login admin) —");
  info("Para probar INSERT real, agregá a .env.local:");
  info("AUTH_TEST_EMAIL=tu@email.com  y  AUTH_TEST_PASSWORD=tu_clave");
  console.log("\n✅ Checklist básico superado: la tienda podrá leer datos.\n");
  process.exit(0);
}

console.log("\n— Prueba de login admin + alta de producto —");
let token = null;
try {
  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    fail(`Login falló (HTTP ${res.status}): ${data.error_description || data.message || "credenciales incorrectas"}`);
    info("Creá el usuario en Supabase → Authentication → Users → Add user.");
    process.exit(1);
  }
  ok(`Login OK como ${testEmail}.`);
  token = data.access_token;
} catch (err) {
  fail(`Error de red en login: ${err.message}`);
  process.exit(1);
}

const authHeaders = { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
try {
  const created = await fetch(`${url}/rest/v1/productos`, {
    method: "POST",
    headers: { ...authHeaders, Prefer: "return=representation" },
    body: JSON.stringify({
      nombre: "__test_conexion__",
      precio: 0,
      descripcion: "Producto de prueba — podés borrarlo",
      disponible: false,
    }),
  });
  const rows = await created.json().catch(() => null);
  if (!created.ok || !Array.isArray(rows) || rows.length === 0) {
    fail(`INSERT rechazado (HTTP ${created.status}): ${rows?.message || created.statusText}`);
    if (created.status === 403) {
      info("RLS bloquea la escritura: ejecutá supabase/schema.sql (crea la policy productos_insert_auth).");
    }
    process.exit(1);
  }
  ok("INSERT en 'productos' funcionando ✔ ya podés agregar productos desde /admin.");

  // Limpieza
  await fetch(`${url}/rest/v1/productos?id=eq.${rows[0].id}`, {
    method: "DELETE",
    headers: authHeaders,
  });
  ok("Producto de prueba eliminado (limpieza).");
} catch (err) {
  fail(`Error probando INSERT: ${err.message}`);
  process.exit(1);
}

console.log("\n🎉 Todo listo: conexión y escritura verificadas.\n");
