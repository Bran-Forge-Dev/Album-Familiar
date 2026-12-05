import { MessageCircle, SendHorizontal, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useProfiles } from '../../hooks/useProfiles'
import { formatRelative } from '../../lib/format'
import { addComment, deleteComment, listComments, subscribeToComments } from '../../services/comments'
import Avatar from '../ui/Avatar'
import Spinner from '../ui/Spinner'

function upsert(list, comment) {
  return list.some((c) => c.id === comment.id) ? list : [...list, comment]
}

export default function Comments({ photoId }) {
  const { user, isAdmin } = useAuth()
  const { byId } = useProfiles()
  const byIdRef = useRef(byId)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    byIdRef.current = byId
  }, [byId])

  useEffect(() => {
    let active = true
    setLoading(true)
    setComments([])
    listComments(photoId)
      .then((data) => active && setComments(data))
      .catch(() => active && setError('No se pudieron cargar los comentarios.'))
      .finally(() => active && setLoading(false))

    const unsubscribe = subscribeToComments(photoId, {
      onInsert: (row) => setComments((list) => upsert(list, { ...row, autor: byIdRef.current.get(row.user_id) })),
      onDelete: (id) => setComments((list) => list.filter((c) => c.id !== id)),
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [photoId])

  async function handleSubmit(event) {
    event.preventDefault()
    const contenido = text.trim()
    if (!contenido) return
    setSending(true)
    setError('')
    try {
      const comment = await addComment(photoId, user.id, contenido)
      setComments((list) => upsert(list, comment))
      setText('')
    } catch {
      setError('No se pudo enviar el comentario.')
    } finally {
      setSending(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('¿Borrar este comentario?')) return
    setComments((list) => list.filter((c) => c.id !== id))
    try {
      await deleteComment(id)
    } catch {
      setError('No se pudo borrar el comentario.')
    }
  }

  return (
    <section>
      <h3 className="mb-3 flex items-center gap-2 font-sans text-sm font-bold tracking-wide text-tinta-500 uppercase">
        <MessageCircle className="size-4" />
        Comentarios {comments.length > 0 && `(${comments.length})`}
      </h3>

      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton size-8 rounded-full" />
              <div className="skeleton h-12 flex-1 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="rounded-2xl bg-crema-100 px-4 py-3 text-sm text-tinta-500">
          Nadie ha comentado todavía. ¡Cuenta qué recuerdas de este momento!
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const autor = comment.autor ?? byId.get(comment.user_id)
            const canDelete = comment.user_id === user.id || isAdmin
            return (
              <li key={comment.id} className="group flex gap-3">
                <Avatar path={autor?.avatar_url} name={autor?.nombre} size="sm" />
                <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-crema-100 px-3.5 py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-bold text-tinta-900">{autor?.nombre ?? 'Familiar'}</span>
                    <span className="shrink-0 text-xs text-tinta-500">{formatRelative(comment.created_at)}</span>
                  </div>
                  <p className="mt-0.5 text-sm break-words whitespace-pre-line text-tinta-700">{comment.contenido}</p>
                </div>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    aria-label="Borrar comentario"
                    className="self-center rounded-full p-1.5 text-tinta-500 opacity-60 transition hover:bg-terracota-50 hover:text-terracota-600 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {error && <p className="mt-3 text-sm font-medium text-terracota-600">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-4 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e)
          }}
          rows={1}
          maxLength={1000}
          placeholder="Escribe un comentario…"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-crema-300 bg-white px-4 py-2.5 text-base outline-none transition focus:border-bosque-500 focus:ring-4 focus:ring-bosque-100"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="Enviar comentario"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bosque-500 text-crema-50 transition hover:bg-bosque-600 active:scale-90 disabled:opacity-40"
        >
          {sending ? <Spinner className="size-4" /> : <SendHorizontal className="size-5" />}
        </button>
      </form>
    </section>
  )
}
