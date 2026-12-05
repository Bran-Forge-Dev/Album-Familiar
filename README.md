# Álbum Familiar

Álbum de fotos privado para la familia. React (Vite) + Tailwind CSS + Supabase.

## Configuración

1. **Base de datos:** en el SQL Editor de Supabase corre, en orden:
   - `supabase/001_schema.sql` (tablas, trigger, RLS y bucket)
   - `supabase/002_ajustes.sql` (bucket privado, políticas de admin/edición, índices, realtime)
   - `supabase/003_albumes.sql` (portada al borrar fotos y limpieza de archivos al borrar álbumes)
2. **Auth:** en *Authentication → Sign In / Providers → Email* desactiva **Allow new users to sign up**.
   Crea cada cuenta en *Authentication → Users → Add user* (marca *Auto Confirm User*).
3. **Admin:** `update public.profiles set rol = 'admin' where id = '<tu-uid>';`
4. **Variables de entorno:**
   ```bash
   cp .env.example .env   # llena VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
   ```

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
npm run lint
```

## Convenciones de Storage

El bucket `family-photos` es privado; las imágenes se muestran con URLs firmadas.
En la base de datos se guarda la **ruta** del archivo (no la URL). Cada usuario sube
solo dentro de su carpeta: `<uid>/avatars/...`, `<uid>/pets/...`, `<uid>/<album_id>/<uuid>.jpg` (+ `_thumb.jpg`).
