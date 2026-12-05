import { ArrowLeft, Camera, ImagePlus, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MemorialBadge } from '../components/pets/PetCard'
import PetFormModal from '../components/pets/PetFormModal'
import PhotoGallery from '../components/photos/PhotoGallery'
import { PhotoGridSkeleton } from '../components/photos/PhotoGrid'
import Avatar from '../components/ui/Avatar'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import Spinner from '../components/ui/Spinner'
import { accentButton, iconButton } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'
import { pluralize } from '../lib/format'
import { deletePet, getPet } from '../services/pets'
import { listPhotos } from '../services/photos'
import NotFound from './NotFound'

export default function PetDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [pet, setPet] = useState(null)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    Promise.all([getPet(id), listPhotos({ petId: id })])
      .then(([petData, photoData]) => {
        setPet(petData)
        setPhotos(photoData)
      })
      .catch(setError)
      .finally(() => setLoading(false))
  }, [id])

  useEffect(load, [load])

  if (!loading && !error && !pet) return <NotFound />

  async function handleDelete() {
    if (!window.confirm(`¿Borrar a ${pet.nombre}? Sus fotos se quedan, pero sin la etiqueta.`)) return
    setDeleting(true)
    try {
      await deletePet(pet)
      navigate('/mascotas', { replace: true })
    } catch {
      window.alert('No se pudo borrar la mascota.')
      setDeleting(false)
    }
  }

  function handlePhotosChange(next) {
    setPhotos(next.filter((photo) => photo.pets.some((p) => p.id === id)))
  }

  return (
    <div>
      <Link
        to="/mascotas"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-tinta-500 hover:text-tinta-900"
      >
        <ArrowLeft className="size-4" />
        Nuestros Peludos
      </Link>

      {loading ? (
        <>
          <div className="mb-8 flex flex-col items-center gap-3 md:flex-row md:gap-6">
            <div className="skeleton size-32 rounded-full" />
            <div className="w-full max-w-sm space-y-3">
              <div className="skeleton mx-auto h-9 w-1/2 rounded-full md:mx-0" />
              <div className="skeleton mx-auto h-5 w-2/3 rounded-full md:mx-0" />
            </div>
          </div>
          <PhotoGridSkeleton />
        </>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : (
        <>
          <header className="relative mb-8 rounded-3xl bg-crema-50 p-6 shadow-suave md:flex md:items-center md:gap-8 md:p-8">
            <div className="absolute top-3 right-3 flex gap-1">
              <button type="button" onClick={() => setEditing(true)} aria-label="Editar mascota" className={iconButton}>
                <Pencil className="size-5" />
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  aria-label="Borrar mascota"
                  className={`${iconButton} hover:bg-terracota-50 hover:text-terracota-600`}
                >
                  {deleting ? <Spinner /> : <Trash2 className="size-5" />}
                </button>
              )}
            </div>
            <div className="flex justify-center">
              <Avatar
                path={pet.avatar_url}
                name={pet.nombre}
                size="xl"
                className={`!size-32 !ring-4 md:!size-40 ${pet.es_memorial ? '!ring-dorado-400/60' : '!ring-crema-200'}`}
              />
            </div>
            <div className="mt-4 text-center md:mt-0 md:text-left">
              {pet.es_memorial && <MemorialBadge className="mb-2" />}
              <h1 className="text-4xl font-semibold">{pet.nombre}</h1>
              <p className="mt-1 text-tinta-500">
                {pet.especie}
                {pet.anio_llegada ? ` · Llegó a la familia en ${pet.anio_llegada}` : ''}
                {' · '}
                {pluralize(photos.length, 'foto')}
              </p>
              {pet.bio && <p className="mt-3 max-w-xl font-display text-lg leading-relaxed whitespace-pre-line">{pet.bio}</p>}
            </div>
          </header>

          {photos.length === 0 ? (
            <EmptyState
              icon={Camera}
              title={`Aún no hay fotos de ${pet.nombre}`}
              action={
                <Link to="/subir" className={accentButton}>
                  <ImagePlus className="size-5" />
                  Subir fotos
                </Link>
              }
            >
              Al subir un recuerdo, toca su nombre para etiquetarlo.
            </EmptyState>
          ) : (
            <PhotoGallery photos={photos} onPhotosChange={handlePhotosChange} showAlbum />
          )}
        </>
      )}

      <PetFormModal
        open={editing}
        pet={pet}
        onClose={() => setEditing(false)}
        onSaved={(saved) => {
          setPet(saved)
          setEditing(false)
        }}
      />
    </div>
  )
}
