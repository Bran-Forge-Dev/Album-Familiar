-- ==============================================================================
-- 002_AJUSTES.SQL — Correr DESPUÉS del script original (SQL Editor de Supabase)
-- ==============================================================================

-- 1. photos.user_id: "on delete set null" + "not null" se contradicen.
--    Permitimos null para conservar las fotos si se elimina un familiar.
alter table public.photos alter column user_id drop not null;

-- 2. Miniatura (~400px) para que la cuadrícula cargue rápido en datos móviles.
--    image_url y thumb_url guardan la RUTA en Storage (ej. "<uid>/<album>/<uuid>.jpg"), no la URL.
alter table public.photos add column if not exists thumb_url text;

-- 3. Helper: ¿el usuario actual es admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin');
$$;

-- 4. Trigger con search_path fijo (recomendado para funciones security definer).
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

-- 5. PROFILES: evitar que un miembro se ponga rol = 'admin' a sí mismo.
drop policy if exists "Usuarios editan su propio perfil" on public.profiles;
create policy "Usuarios editan su propio perfil" on public.profiles
  for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
revoke update on public.profiles from anon, authenticated;
grant update (nombre, avatar_url) on public.profiles to authenticated;

-- 6. ALBUMS: faltaban editar (portada, título) y borrar.
create policy "Creador o admin edita albumes" on public.albums
  for update to authenticated
  using (auth.uid() = creado_por or public.is_admin())
  with check (auth.uid() = creado_por or public.is_admin());
create policy "Creador o admin borra albumes" on public.albums
  for delete to authenticated
  using (auth.uid() = creado_por or public.is_admin());

-- 7. PHOTOS: faltaba editar caption/fecha; el admin también puede borrar.
create policy "Usuarios editan sus fotos" on public.photos
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Usuarios borran sus propias fotos" on public.photos;
create policy "Dueño o admin borra fotos" on public.photos
  for delete to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- 8. PETS: cualquiera registra/edita, solo admin borra (borrar quita todas sus etiquetas).
drop policy if exists "Familia gestiona mascotas" on public.pets;
create policy "Familia registra mascotas" on public.pets
  for insert to authenticated with check (true);
create policy "Familia edita mascotas" on public.pets
  for update to authenticated using (true) with check (true);
create policy "Admin borra mascotas" on public.pets
  for delete to authenticated using (public.is_admin());

-- 9. COMMENTS: el admin también puede moderar.
drop policy if exists "Usuarios borran sus comentarios" on public.comments;
create policy "Autor o admin borra comentarios" on public.comments
  for delete to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- 10. ÍNDICES (Postgres no indexa llaves foráneas automáticamente).
create index if not exists photos_album_idx    on public.photos (album_id, fecha_tomada desc);
create index if not exists photos_user_idx     on public.photos (user_id, created_at desc);
create index if not exists photo_pets_pet_idx  on public.photo_pets (pet_id);
create index if not exists comments_photo_idx  on public.comments (photo_id, created_at);
create index if not exists albums_cat_anio_idx on public.albums (categoria, anio desc);

-- 11. REALTIME para comentarios en vivo.
alter publication supabase_realtime add table public.comments;

-- 12. STORAGE: bucket PRIVADO (se ve con URLs firmadas), límite de tamaño y tipos.
update storage.buckets
set public = false,
    file_size_limit = 2097152, -- 2 MB
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'family-photos';

-- Cada quien sube solo a su carpeta "<uid>/..."; "owner" está obsoleto, se usa owner_id.
drop policy if exists "Familia sube fotos a storage" on storage.objects;
drop policy if exists "Familia borra sus fotos en storage" on storage.objects;

create policy "Familia sube a su carpeta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'family-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Familia reemplaza sus archivos" on storage.objects
  for update to authenticated
  using (bucket_id = 'family-photos' and owner_id = auth.uid()::text);

create policy "Dueño o admin borra archivos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'family-photos' and (owner_id = auth.uid()::text or public.is_admin()));
