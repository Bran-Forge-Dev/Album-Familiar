import { ArrowLeft, Camera, ImagePlus, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AlbumFormModal from '../components/albums/AlbumFormModal'
import PhotoGallery from '../components/photos/PhotoGallery'
import { PhotoGridSkeleton } from '../components/photos/PhotoGrid'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import Spinner from '../components/ui/Spinner'
import { accentButton, iconButton } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'
import { CATEGORIAS } from '../lib/constants'
import { pluralize } from '../lib/format'
import NotFound from './NotFound'
import { deleteAlbum, getAlbum, updateAlbum } from '../services/albums'
import { listPhotos } from '../services/photos'

export default function AlbumDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const [album, setAlbum] = useState(null)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([getAlbum(id), listPhotos({ albumId: id })])
      .then(([albumData, photoData]) => {
        setAlbum(albumData)
        setPhotos(photoData)
      })
      .catch(setError)
      .finally(() => setLoading(false))
  }, [id])

  useEffect(load, [load])

  if (!loading && !error && !album) return <NotFound />

  const canEdit = album && (album.creado_por === user.id || isAdmin)
  const categoria = album ? (CATEGORIAS[album.categoria] ?? CATEGORIAS.evento) : null
  const uploadLink = `/subir?album=${id}`

  async function handleDelete() {
    const message = photos.length
      ? `¿Borrar «${album.titulo}» y sus ${pluralize(photos.length, 'foto')}? Esto no se puede deshacer.`
      : `¿Borrar el álbum «${album.titulo}»?`
    if (!window.confirm(message)) return
    setDeleting(true)
    try {
      await deleteAlbum(album.id)
      navigate('/', { replace: true })
    } catch {
      window.alert('No se pudo borrar el álbum.')
      setDeleting(false)
    }
  }

  async function handleSetCover(path) {
    const updated = await updateAlbum(album.id, { portada_url: path })
    setAlbum((current) => ({ ...current, ...updated, coverPath: path }))
  }

  return (
    <div>
      <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-tinta-500 hover:text-tinta-900">
        <ArrowLeft className="size-4" />
        Álbumes
      </Link>

      {loading ? (
        <>
          <div className="mb-6 space-y-3">
            <div className="skeleton h-9 w-2/3 rounded-full" />
            <div className="skeleton h-5 w-1/3 rounded-full" />
          </div>
          <PhotoGridSkeleton />
        </>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : (
        <>
          <header className="mb-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${categoria.badge}`}>
                    <categoria.icon className="size-3.5" />
                    {categoria.label}
                  </span>
                  <span className="rounded-full bg-crema-200 px-2.5 py-1 text-tinta-700">{album.anio}</span>
                  <span className="rounded-full bg-crema-200 px-2.5 py-1 text-tinta-700">{pluralize(photos.length, 'foto')}</span>
                </div>
                <h1 className="text-3xl font-semibold break-words md:text-4xl">{album.titulo}</h1>
                {album.descripcion && <p className="mt-2 max-w-2xl whitespace-pre-line text-tinta-500">{album.descripcion}</p>}
              </div>
              {canEdit && (
                <div className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => setEditing(true)} aria-label="Editar álbum" className={iconButton}>
                    <Pencil className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    aria-label="Borrar álbum"
                    className={`${iconButton} hover:bg-terracota-50 hover:text-terracota-600`}
                  >
                    {deleting ? <Spinner /> : <Trash2 className="size-5" />}
                  </button>
                </div>
              )}
            </div>
            {photos.length > 0 && (
              <Link to={uploadLink} className={`${accentButton} mt-4`}>
                <ImagePlus className="size-5" />
                Agregar fotos
              </Link>
            )}
          </header>

          {photos.length === 0 ? (
            <EmptyState
              icon={Camera}
              title="Este álbum está esperando sus recuerdos"
              action={
                <Link to={uploadLink} className={accentButton}>
                  <ImagePlus className="size-5" />
                  Agregar fotos
                </Link>
              }
            >
              Sube las primeras fotos y cuenta la historia detrás de cada una.
            </EmptyState>
          ) : (
            <PhotoGallery photos={photos} onPhotosChange={setPhotos} album={album} onSetCover={handleSetCover} />
          )}

          <AlbumFormModal
            open={editing}
            album={album}
            onClose={() => setEditing(false)}
            onSaved={(updated) => {
              setAlbum((current) => ({ ...current, ...updated }))
              setEditing(false)
            }}
          />
        </>
      )}
    </div>
  )
}
