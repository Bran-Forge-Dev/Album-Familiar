import { supabase } from '../lib/supabase'

const COMMENT_SELECT = '*, autor:profiles(id, nombre, avatar_url)'

export async function listComments(photoId) {
  const { data, error } = await supabase
    .from('comments')
    .select(COMMENT_SELECT)
    .eq('photo_id', photoId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function addComment(photoId, userId, contenido) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ photo_id: photoId, user_id: userId, contenido })
    .select(COMMENT_SELECT)
    .single()
  if (error) throw error
  return data
}

export async function deleteComment(id) {
  const { error } = await supabase.from('comments').delete().eq('id', id)
  if (error) throw error
}

export function subscribeToComments(photoId, { onInsert, onDelete }) {
  const channel = supabase
    .channel(`comments:${photoId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'comments', filter: `photo_id=eq.${photoId}` },
      (payload) => onInsert(payload.new),
    )
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'comments' }, (payload) => onDelete(payload.old.id))
    .subscribe()
  return () => supabase.removeChannel(channel)
}
