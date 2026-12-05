-- ==============================================================================
-- 003_ALBUMES.SQL — Correr DESPUÉS de 002_ajustes.sql
-- ==============================================================================

-- 1. Al borrar la foto que era portada, se limpia albums.portada_url
--    (la app vuelve a usar la foto más reciente del álbum).
create or replace function public.limpiar_portada()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.albums
     set portada_url = null
   where id = old.album_id
     and portada_url in (old.thumb_url, old.image_url);
  return old;
end;
$$;

drop trigger if exists limpiar_portada on public.photos;
create trigger limpiar_portada
  after delete on public.photos
  for each row execute function public.limpiar_portada();

-- 2. El creador de un álbum puede borrar los archivos que otros familiares
--    subieron a ese álbum (ruta "<uid>/<album_id>/..."), para no dejar
--    archivos huérfanos al borrar el álbum.
drop policy if exists "Dueño o admin borra archivos" on storage.objects;
create policy "Dueño, creador del álbum o admin borra archivos" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'family-photos' and (
      owner_id = auth.uid()::text
      or public.is_admin()
      or exists (
        select 1 from public.albums a
        where a.id::text = (storage.foldername(name))[2]
          and a.creado_por = auth.uid()
      )
    )
  );
