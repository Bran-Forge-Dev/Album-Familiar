import { supabase } from '../lib/supabase'

export async function listProfiles() {
  const { data, error } = await supabase.from('profiles').select('id, nombre, avatar_url, rol').order('nombre')
  if (error) throw error
  return data
}

export async function listProfilesWithCounts() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nombre, avatar_url, rol, photo_count:photos(count)')
    .order('nombre')
  if (error) throw error
  return data.map((p) => ({ ...p, photoCount: p.photo_count?.[0]?.count ?? 0 }))
}
