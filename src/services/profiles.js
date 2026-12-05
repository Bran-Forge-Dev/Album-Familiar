import { supabase } from '../lib/supabase'

export async function listProfiles() {
  const { data, error } = await supabase.from('profiles').select('id, nombre, avatar_url, rol').order('nombre')
  if (error) throw error
  return data
}
