-- ==============================================================================
-- 1. EXTENSIONES Y CONFIGURACIÓN INICIAL
-- ==============================================================================
create extension if not exists "uuid-ossp";

-- ==============================================================================
-- 2. TABLAS PRINCIPALES
-- ==============================================================================

-- Perfiles de los familiares (vinculados a auth.users de Supabase)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  nombre text not null,
  avatar_url text,
  rol text default 'miembro' check (rol in ('admin', 'miembro')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Álbumes (por Eventos, Años o Mascotas)
create table public.albums (
  id uuid default uuid_generate_v4() primary key,
  titulo text not null,
  descripcion text,
  categoria text not null check (categoria in ('evento', 'anio', 'mascota')),
  anio integer not null default extract(year from now()),
  portada_url text,
  creado_por uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Fotos / Recuerdos
create table public.photos (
  id uuid default uuid_generate_v4() primary key,
  album_id uuid references public.albums(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete set null not null,
  image_url text not null,
  caption text,
  fecha_tomada date default current_date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Mascotas de la familia
create table public.pets (
  id uuid default uuid_generate_v4() primary key,
  nombre text not null,
  especie text not null, -- Ej: 'Perro', 'Gato', etc.
  anio_llegada integer,
  avatar_url text,
  bio text,
  es_memorial boolean default false not null, -- True para mascotas fallecidas (In Memoriam)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tabla intermedia: Etiquetado de mascotas en fotos (Muchos a Muchos)
create table public.photo_pets (
  photo_id uuid references public.photos(id) on delete cascade not null,
  pet_id uuid references public.pets(id) on delete cascade not null,
  primary key (photo_id, pet_id)
);

-- Comentarios y anécdotas en las fotos
create table public.comments (
  id uuid default uuid_generate_v4() primary key,
  photo_id uuid references public.photos(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  contenido text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==============================================================================
-- 3. TRIGGER AUTOMÁTICO PARA CREAR PERFIL AL REGISTRAR USUARIO
-- ==============================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nombre, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- 4. SEGURIDAD (ROW LEVEL SECURITY - RLS)
-- Solo usuarios autenticados (la familia) pueden ver y subir contenido
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;
alter table public.pets enable row level security;
alter table public.photo_pets enable row level security;
alter table public.comments enable row level security;

-- Políticas de lectura (Todos los familiares logueados ven todo)
create policy "Familia ve perfiles" on public.profiles for select to authenticated using (true);
create policy "Familia ve albumes" on public.albums for select to authenticated using (true);
create policy "Familia ve fotos" on public.photos for select to authenticated using (true);
create policy "Familia ve mascotas" on public.pets for select to authenticated using (true);
create policy "Familia ve etiquetas mascotas" on public.photo_pets for select to authenticated using (true);
create policy "Familia ve comentarios" on public.comments for select to authenticated using (true);

-- Políticas de inserción y edición
create policy "Usuarios editan su propio perfil" on public.profiles for update to authenticated using (auth.uid() = id);
create policy "Familia crea albumes" on public.albums for insert to authenticated with check (auth.uid() = creado_por);
create policy "Familia sube fotos" on public.photos for insert to authenticated with check (auth.uid() = user_id);
create policy "Usuarios borran sus propias fotos" on public.photos for delete to authenticated using (auth.uid() = user_id);
create policy "Familia gestiona mascotas" on public.pets for all to authenticated using (true) with check (true);
create policy "Familia etiqueta mascotas" on public.photo_pets for all to authenticated using (true) with check (true);
create policy "Familia comenta" on public.comments for insert to authenticated with check (auth.uid() = user_id);
create policy "Usuarios borran sus comentarios" on public.comments for delete to authenticated using (auth.uid() = user_id);

-- ==============================================================================
-- 5. STORAGE BUCKET PARA LAS FOTOS
-- ==============================================================================
insert into storage.buckets (id, name, public)
values ('family-photos', 'family-photos', true)
on conflict (id) do nothing;

create policy "Familia ve fotos en storage"
  on storage.objects for select to authenticated
  using (bucket_id = 'family-photos');

create policy "Familia sube fotos a storage"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'family-photos');

create policy "Familia borra sus fotos en storage"
  on storage.objects for delete to authenticated
  using (bucket_id = 'family-photos' and auth.uid() = owner);