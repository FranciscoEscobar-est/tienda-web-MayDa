# MayDa — Catálogo Digital con Pedidos por WhatsApp

Aplicación web full-stack para **MayDa** (productos regionales del Norte Argentino: frutos secos, hierbas serranas, especias y dulces), construida con:

- **Next.js 16 (App Router)** + **TypeScript**
- **Tailwind CSS v4** (enfoque Mobile-First, paleta borravino, blanco cálido y marrón claro)
- **Lucide React**
- **Supabase** (PostgreSQL + RLS + Auth + Storage)
- **browser-image-compression** (compresión cliente a WebP ~200 KB)

## Puesta en marcha

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar Supabase:**
   - Abrí tu proyecto en Supabase → **SQL Editor → New Query**.
   - Pegá y ejecutá el contenido de [`supabase/schema.sql`](supabase/schema.sql). Esto crea las tablas `categorias` y `productos`, índices, políticas RLS, el bucket público `productos` y la función RPC `actualizar_precios_masivo`.
   - En **Authentication → Sign In / Providers → Email**, desactivá **"Allow new users to sign up"** y creá el usuario administrador desde **Authentication → Users → Add user**.

3. **Variables de entorno:**
   - Copiá `.env.local.example` a `.env.local` y completá:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_o_publishable_key
     NEXT_PUBLIC_WHATSAPP_NUMBER=549387XXXXXXX
     NEXT_PUBLIC_STORE_NAME=MayDa
     ```

4. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```
   - Tienda pública: `http://localhost:3000`
   - Panel administrador: `http://localhost:3000/admin` (login en `/admin/login`)

## Funcionalidades principales

### Tienda pública (`/`)
- Catálogo sin login ni registro, renderizado en servidor con **Next.js Cache Components** (`<Suspense>`).
- Buscador en tiempo real y filtros por categoría en el cliente.
- Carrito persistido en `localStorage` mediante `CartContext` (`useSyncExternalStore`, sincronizado entre pestañas y precios/disponibilidad vivos).
- Barra flotante inferior y Drawer lateral/inferior con formulario de pedido (nombre obligatorio, retiro o envío con dirección condicional, efectivo o transferencia y notas).
- Botón **"Enviar pedido por WhatsApp"** con mensaje formateado y codificado con `encodeURIComponent()`.

### Panel de administración (`/admin`)
- Protegido con `src/proxy.ts` (convención de Next.js 16) + verificación server-side en cada ruta y políticas RLS en Supabase.
- Switch instantáneo **Disponible / Pausado** con actualización optimista.
- CRUD completo de **Productos** (`/admin`) y **Categorías** (`/admin/categorias`).
- Compresión automática de fotos en el navegador antes de subir al bucket `productos` (~200 KB WebP) y limpieza automática de imágenes reemplazadas o eliminadas.
- **Ajuste masivo de precios (`%`)** por categoría o global con redondeo configurable y vista previa, ejecutado de forma atómica en PostgreSQL (`actualizar_precios_masivo`).
