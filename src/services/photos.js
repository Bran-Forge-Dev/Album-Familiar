import { supabase } from '../lib/supabase'
import { removeFiles } from '../lib/storage'

const PHOTO_SELECT =
  '*, autor:profiles(id, nombre, avatar_url), album:albums(id, titulo), photo_pets(pet:pets(id, nombre, avatar_url, es_memorial))'

export function normalizePhoto(photo) {
  return { ...photo, pets: (photo.photo_pets ?? []).map((tag) => tag.pet).filter(Boolean) }
}

export async function listPhotos({ albumId, userId, petId } = {}) {
  let query = supabase
    .from('photos')
    .select(petId ? `${PHOTO_SELECT}, pet_filter:photo_pets!inner(pet_id)` : PHOTO_SELECT)
  if (albumId) query = query.eq('album_id', albumId)
  if (userId) query = query.eq('user_id', userId)
  if (petId) query = query.eq('pet_filter.pet_id', petId)
  const { data, error } = await query
    .order('fecha_tomada', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(normalizePhoto)
}

export async function getPhoto(id) {
  const { data, error } = await supabase.from('photos').select(PHOTO_SELECT).eq('id', id).single()
  if (error) throw error
  return normalizePhoto(data)
}

export async function createPhoto({ albumId, userId, imagePath, thumbPath, caption, fechaTomada, petIds = [] }) {
  const { data, error } = await supabase
    .from('photos')
    .insert({
      album_id: albumId,
      user_id: userId,
      image_url: imagePath,
      thumb_url: thumbPath,
      caption: caption || null,
      fecha_tomada: fechaTomada || null,
    })
    .select('id')
    .single()
  if (error) throw error
  if (petIds.length) {
    try {
      await setPhotoPets(data.id, petIds)
    } catch (tagError) {
      await supabase.from('photos').delete().eq('id', data.id)
      throw tagError
    }
  }
  return data
}

export async function updatePhoto(id, changes) {
  const { error } = await supabase.from('photos').update(changes).eq('id', id)
  if (error) throw error
  return getPhoto(id)
}

export async function setPhotoPets(photoId, petIds) {
  const { error: deleteError } = await supabase.from('photo_pets').delete().eq('photo_id', photoId)
  if (deleteError) throw deleteError
  if (!petIds.length) return
  const { error } = await supabase.from('photo_pets').insert(petIds.map((petId) => ({ photo_id: photoId, pet_id: petId })))
  if (error) throw error
}

export async function deletePhoto(photo) {
  const { error } = await supabase.from('photos').delete().eq('id', photo.id)
  if (error) throw error
  await removeFiles([photo.image_url, photo.thumb_url]).catch(() => {})
}
