-- =====================================================================
-- MayDa - Productos Regionales del Norte Argentino
-- Catalogo Digital + Pedidos por WhatsApp + Panel Admin
-- Script idempotente para Supabase (PostgreSQL + RLS + Storage)
-- =====================================================================

-- 1. Extension para UUID (ya suele estar activa en Supabase)
create extension if not exists pgcrypto;

-- 2. Tabla: categorias
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(trim(nombre)) > 0),
  orden integer not null default 0,
  created_at timestamptz not null default now()
);

-- Evitar nombres duplicados sin importar mayusculas/minusculas
create unique index if not exists idx_categorias_nombre_lower
  on public.categorias (lower(trim(nombre)));

create index if not exists idx_categorias_orden
  on public.categorias (orden asc, nombre asc);

-- 3. Tabla: productos
create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(trim(nombre)) > 0),
  descripcion text not null default '',
  precio numeric(12, 2) not null check (precio >= 0),
  imagen_url text,
  categoria_id uuid references public.categorias(id) on delete set null,
  disponible boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_productos_categoria_id
  on public.productos (categoria_id);

create index if not exists idx_productos_disponible
  on public.productos (disponible);

create index if not exists idx_productos_nombre
  on public.productos (nombre);

-- 4. Row Level Security (RLS)
alter table public.categorias enable row level security;
alter table public.productos enable row level security;

-- ---- Politicas para CATEGORIAS ----
drop policy if exists "categorias_select_public" on public.categorias;
create policy "categorias_select_public"
  on public.categorias
  for select
  to anon, authenticated
  using (true);

drop policy if exists "categorias_insert_auth" on public.categorias;
create policy "categorias_insert_auth"
  on public.categorias
  for insert
  to authenticated
  with check (true);

drop policy if exists "categorias_update_auth" on public.categorias;
create policy "categorias_update_auth"
  on public.categorias
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "categorias_delete_auth" on public.categorias;
create policy "categorias_delete_auth"
  on public.categorias
  for delete
  to authenticated
  using (true);

-- ---- Politicas para PRODUCTOS ----
-- Tienda publica (anon): solo ve productos disponibles = true
drop policy if exists "productos_select_anon_disponibles" on public.productos;
create policy "productos_select_anon_disponibles"
  on public.productos
  for select
  to anon
  using (disponible = true);

-- Admin (authenticated): ve todos los productos (disponibles y pausados)
drop policy if exists "productos_select_auth_todos" on public.productos;
create policy "productos_select_auth_todos"
  on public.productos
  for select
  to authenticated
  using (true);

drop policy if exists "productos_insert_auth" on public.productos;
create policy "productos_insert_auth"
  on public.productos
  for insert
  to authenticated
  with check (true);

drop policy if exists "productos_update_auth" on public.productos;
create policy "productos_update_auth"
  on public.productos
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "productos_delete_auth" on public.productos;
create policy "productos_delete_auth"
  on public.productos
  for delete
  to authenticated
  using (true);

-- 5. Storage: Bucket "productos" (lectura publica, escritura solo autenticados)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'productos',
  'productos',
  true,
  2097152, -- Tope de seguridad 2 MB (el cliente comprime a ~200 KB)
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "storage_productos_select_public" on storage.objects;
create policy "storage_productos_select_public"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'productos');

drop policy if exists "storage_productos_insert_auth" on storage.objects;
create policy "storage_productos_insert_auth"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'productos');

drop policy if exists "storage_productos_update_auth" on storage.objects;
create policy "storage_productos_update_auth"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'productos')
  with check (bucket_id = 'productos');

drop policy if exists "storage_productos_delete_auth" on storage.objects;
create policy "storage_productos_delete_auth"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'productos');

-- 6. Funcion RPC para actualizacion masiva de precios (atomica)
-- p_porcentaje: ej. 10 para +10%, -15 para -15%
-- p_categoria_id: NULL para todos los productos o UUID de una categoria
-- p_redondeo: multiplo de redondeo (ej. 1 = entero, 10, 50, 100)
create or replace function public.actualizar_precios_masivo(
  p_porcentaje numeric,
  p_categoria_id uuid default null,
  p_redondeo integer default 1
)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_actualizados integer;
begin
  if auth.uid() is null then
    raise exception 'No autorizado';
  end if;

  if p_redondeo <= 0 then
    raise exception 'El redondeo debe ser mayor a 0';
  end if;

  if p_porcentaje < -99 then
    raise exception 'El descuento no puede ser menor a -99%%';
  end if;

  update public.productos
  set precio = greatest(
    0,
    round((precio * (1 + p_porcentaje / 100.0)) / p_redondeo) * p_redondeo
  )
  where (p_categoria_id is null or categoria_id = p_categoria_id);

  get diagnostics v_actualizados = row_count;
  return v_actualizados;
end;
$$;

revoke all on function public.actualizar_precios_masivo(numeric, uuid, integer) from public, anon;
grant execute on function public.actualizar_precios_masivo(numeric, uuid, integer) to authenticated;

-- 7. (Opcional) Categorias sugeridas para MayDa - descomentar si queres cargarlas
/*
insert into public.categorias (nombre, orden) values
  ('Frutos Secos', 1),
  ('Hierbas Serranas', 2),
  ('Especias y Condimentos', 3),
  ('Frutas Desecadas', 4),
  ('Mieles y Dulces', 5),
  ('Infusiones', 6);
*/
