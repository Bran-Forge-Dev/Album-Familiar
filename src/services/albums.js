import { supabase } from '../lib/supabase'
import { removeFiles } from '../lib/storage'

const ALBUM_SELECT = '*, photo_count:photos(count), cover:photos(thumb_url, image_url)'

function withCover(query) {
  return query
    .order('created_at', { referencedTable: 'cover', ascending: false })
    .limit(1, { referencedTable: 'cover' })
}

function normalizeAlbum(album) {
  const latest = album.cover?.[0]
  return {
    ...album,
    photoCount: album.photo_count?.[0]?.count ?? 0,
    coverPath: album.portada_url || latest?.thumb_url || latest?.image_url || null,
  }
}

export async function listAlbums() {
  const { data, error } = await withCover(
    supabase
      .from('albums')
      .select(ALBUM_SELECT)
      .order('anio', { ascending: false })
      .order('created_at', { ascending: false }),
  )
  if (error) throw error
  return data.map(normalizeAlbum)
}

export async function getAlbum(id) {
  const { data, error } = await withCover(supabase.from('albums').select(ALBUM_SELECT).eq('id', id)).maybeSingle()
  if (error) throw error
  return data ? normalizeAlbum(data) : null
}

export async function createAlbum({ titulo, descripcion, categoria, anio }, userId) {
  const { data, error } = await supabase
    .from('albums')
    .insert({ titulo, descripcion: descripcion || null, categoria, anio, creado_por: userId })
    .select()
    .single()
  if (error) throw error
  return normalizeAlbum(data)
}

export async function updateAlbum(id, changes) {
  const { data, error } = await supabase.from('albums').update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteAlbum(id) {
  const { data: photos, error: photosError } = await supabase
    .from('photos')
    .select('image_url, thumb_url')
    .eq('album_id', id)
  if (photosError) throw photosError
  await removeFiles(photos.flatMap((p) => [p.image_url, p.thumb_url])).catch(() => {})
  const { error } = await supabase.from('albums').delete().eq('id', id)
  if (error) throw error
}
