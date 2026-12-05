import { supabase } from '../lib/supabase'
import { removeFiles } from '../lib/storage'

export async function listPets() {
  const { data, error } = await supabase
    .from('pets')
    .select('*, photo_count:photo_pets(count)')
    .order('es_memorial', { ascending: true })
    .order('nombre', { ascending: true })
  if (error) throw error
  return data.map((pet) => ({ ...pet, photoCount: pet.photo_count?.[0]?.count ?? 0 }))
}

export async function getPet(id) {
  const { data, error } = await supabase.from('pets').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

export async function createPet(values) {
  const { data, error } = await supabase.from('pets').insert(values).select().single()
  if (error) throw error
  return { ...data, photoCount: 0 }
}

export async function updatePet(id, changes) {
  const { data, error } = await supabase.from('pets').update(changes).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deletePet(pet) {
  const { error } = await supabase.from('pets').delete().eq('id', pet.id)
  if (error) throw error
  await removeFiles([pet.avatar_url]).catch(() => {})
}
