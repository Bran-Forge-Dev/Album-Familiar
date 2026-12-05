import { Calendar, ChevronLeft, ChevronRight, FolderOpen, ImagePlus, Pencil, Star, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSignedUrl } from '../../hooks/useSignedUrl'
import { formatDate, formatRelative } from '../../lib/format'
import { deletePhoto, updatePhoto } from '../../services/photos'
import Avatar from '../ui/Avatar'
import Spinner from '../ui/Spinner'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../ui/styles'
import Comments from './Comments'

function LightboxImage({ photo }) {
  const { url: thumbUrl } = useSignedUrl(photo.thumb_url)
  const { url: fullUrl } = useSignedUrl(photo.image_url)
  const [loadedUrl, setLoadedUrl] = useState(null)
  const loaded = fullUrl && loadedUrl === fullUrl

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {!loaded && !thumbUrl && <Spinner className="size-8 text-crema-200" />}
      {thumbUrl && !loaded && (
        <img src={thumbUrl} alt="" className="absolute inset-0 m-auto max-h-full max-w-full scale-[1.01] object-contain blur-sm" />
      )}
      {fullUrl && (
        <img
          src={fullUrl}
          alt={photo.caption ?? ''}
          onLoad={() => setLoadedUrl(fullUrl)}
          className={`relative max-h-full max-w-full object-contain transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}

function PhotoEditor({ photo, onCancel, onSaved }) {
  const [caption, setCaption] = useState(photo.caption ?? '')
  const [fecha, setFecha] = useState(photo.fecha_tomada ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    try {
      onSaved(await updatePhoto(photo.id, { caption: caption.trim() || null, fecha_tomada: fecha || null }))
    } catch {
      setError('No se pudieron guardar los cambios.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl bg-crema-100 p-4">
      <label className="block">
        <span className={labelClass}>Anécdota</span>
        <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={3} maxLength={1000} className={`${inputClass} resize-none`} />
      </label>
      <label className="block">
        <span className={labelClass}>Fecha de la foto</span>
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={inputClass} />
      </label>
      {error && <p className="text-sm font-medium text-terracota-600">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className={`${secondaryButton} flex-1 py-2.5`}>
          Cancelar
        </button>
        <button type="submit" disabled={saving} className={`${primaryButton} flex-1 py-2.5`}>
          {saving && <Spinner className="size-4" />}
          Guardar
        </button>
      </div>
    </form>
  )
}

export default function Lightbox({ photos, index, onIndexChange, onClose, onPhotoUpdated, onPhotoDeleted, album, onSetCover, showAlbum }) {
  const { user, isAdmin } = useAuth()
  const photo = photos[index]
  const [editingId, setEditingId] = useState(null)
  const [busy, setBusy] = useState(false)
  const touchStart = useRef(null)
  const scrollRef = useRef(null)

  const hasPrev = index > 0
  const hasNext = index < photos.length - 1
  const goPrev = useCallback(() => hasPrev && onIndexChange(index - 1), [hasPrev, index, onIndexChange])
  const goNext = useCallback(() => hasNext && onIndexChange(index + 1), [hasNext, index, onIndexChange])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [photo?.id])

  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('input, textarea')) return
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') goPrev()
      if (event.key === 'ArrowRight') goNext()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, goPrev, goNext])

  if (!photo) return null

  const editing = editingId === photo.id
  const setEditing = (value) => setEditingId(value ? photo.id : null)
  const isOwner = photo.user_id === user.id
  const canDelete = isOwner || isAdmin
  const canSetCover = album && (album.creado_por === user.id || isAdmin)
  const coverPath = photo.thumb_url || photo.image_url
  const isCover = album?.portada_url && album.portada_url === coverPath

  async function handleDelete() {
    if (!window.confirm('¿Borrar esta foto para siempre? También se borrarán sus comentarios.')) return
    setBusy(true)
    try {
      await deletePhoto(photo)
      onPhotoDeleted(photo)
    } catch {
      window.alert('No se pudo borrar la foto.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSetCover() {
    setBusy(true)
    try {
      await onSetCover(coverPath)
    } finally {
      setBusy(false)
    }
  }

  const onTouchStart = (event) => {
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }
  const onTouchEnd = (event) => {
    if (!touchStart.current) return
    const dx = event.changedTouches[0].clientX - touchStart.current.x
    const dy = event.changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx > 0 ? goPrev : goNext)()
  }

  const navButton =
    'absolute top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-black/40 p-3 text-white backdrop-blur transition hover:bg-black/60 md:flex'
  const toolButton = 'flex size-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60 active:scale-90'

  return createPortal(
    <div className="fixed inset-0 z-50 animate-fade-in bg-[#16110d]">
      <div ref={scrollRef} className="flex h-full flex-col overflow-y-auto md:flex-row md:overflow-hidden">
        <div
          className="relative flex h-[62dvh] shrink-0 items-center justify-center p-2 select-none md:h-full md:flex-1 md:p-8"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="pt-safe absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3">
            <button type="button" onClick={onClose} aria-label="Cerrar" className={toolButton}>
              <X className="size-5" />
            </button>
            <span className="rounded-full bg-black/40 px-3 py-1 text-sm font-semibold text-white/90 backdrop-blur">
              {index + 1} / {photos.length}
            </span>
            <div className="flex gap-2">
              {canSetCover && (
                <button
                  type="button"
                  onClick={handleSetCover}
                  disabled={busy || isCover}
                  aria-label={isCover ? 'Es la portada del álbum' : 'Usar como portada'}
                  title={isCover ? 'Es la portada del álbum' : 'Usar como portada'}
                  className={toolButton}
                >
                  {isCover ? <Star className="size-5 fill-dorado-400 text-dorado-400" /> : <ImagePlus className="size-5" />}
                </button>
              )}
              {isOwner && (
                <button type="button" onClick={() => setEditing(!editing)} aria-label="Editar foto" className={toolButton}>
                  <Pencil className="size-5" />
                </button>
              )}
              {canDelete && (
                <button type="button" onClick={handleDelete} disabled={busy} aria-label="Borrar foto" className={toolButton}>
                  {busy ? <Spinner className="size-5" /> : <Trash2 className="size-5" />}
                </button>
              )}
            </div>
          </div>

          {hasPrev && (
            <button type="button" onClick={goPrev} aria-label="Foto anterior" className={`${navButton} left-4`}>
              <ChevronLeft className="size-6" />
            </button>
          )}
          <LightboxImage key={photo.id} photo={photo} />
          {hasNext && (
            <button type="button" onClick={goNext} aria-label="Foto siguiente" className={`${navButton} right-4`}>
              <ChevronRight className="size-6" />
            </button>
          )}
        </div>

        <aside className="flex-1 rounded-t-3xl bg-crema-50 px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:h-full md:w-[400px] md:flex-none md:overflow-y-auto md:rounded-none md:p-6">
          <div className="flex items-center gap-3">
            <Avatar path={photo.autor?.avatar_url} name={photo.autor?.nombre} />
            <div className="min-w-0">
              <Link
                to={photo.user_id ? `/familia?miembro=${photo.user_id}` : '/familia'}
                onClick={onClose}
                className="block truncate font-bold text-tinta-900 hover:underline"
              >
                {photo.autor?.nombre ?? 'Familiar'}
              </Link>
              <p className="text-xs text-tinta-500">Subida {formatRelative(photo.created_at)}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {photo.fecha_tomada && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-crema-200 px-3 py-1 font-semibold text-tinta-700">
                <Calendar className="size-4" />
                {formatDate(photo.fecha_tomada)}
              </span>
            )}
            {showAlbum && photo.album && (
              <Link
                to={`/albumes/${photo.album.id}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-full bg-bosque-50 px-3 py-1 font-semibold text-bosque-700 hover:bg-bosque-100"
              >
                <FolderOpen className="size-4" />
                {photo.album.titulo}
              </Link>
            )}
          </div>

          <div className="mt-4">
            {editing ? (
              <PhotoEditor
                photo={photo}
                onCancel={() => setEditing(false)}
                onSaved={(updated) => {
                  setEditing(false)
                  onPhotoUpdated(updated)
                }}
              />
            ) : (
              photo.caption && <p className="font-display text-lg leading-relaxed whitespace-pre-line text-tinta-900">{photo.caption}</p>
            )}
          </div>

          {photo.pets.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {photo.pets.map((pet) => (
                <Link
                  key={pet.id}
                  to={`/mascotas/${pet.id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-full border border-dorado-400/40 bg-dorado-100 py-1 pr-3 pl-1 text-sm font-semibold text-tinta-700 transition hover:bg-dorado-400/30"
                >
                  <Avatar path={pet.avatar_url} name={pet.nombre} size="sm" className="!size-6 !ring-0" />
                  {pet.nombre}
                  {pet.es_memorial && <Star className="size-3.5 fill-dorado-500 text-dorado-500" aria-label="In Memoriam" />}
                </Link>
              ))}
            </div>
          )}

          <hr className="my-5 border-crema-200" />
          <Comments photoId={photo.id} />
        </aside>
      </div>
    </div>,
    document.body,
  )
}
