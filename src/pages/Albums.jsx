import { FolderPlus, Images } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AlbumCard, { AlbumCardSkeleton } from '../components/albums/AlbumCard'
import AlbumFormModal from '../components/albums/AlbumFormModal'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import PageHeader from '../components/ui/PageHeader'
import { accentButton } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'
import { pluralize } from '../lib/format'
import { listAlbums } from '../services/albums'

const TABS = [
  { id: 'todos', label: 'Todos' },
  { id: 'eventos', label: 'Por eventos' },
  { id: 'anios', label: 'Por años' },
]

function AlbumGrid({ albums }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {albums.map((album) => (
        <AlbumCard key={album.id} album={album} />
      ))}
    </div>
  )
}

export default function Albums() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = TABS.some((t) => t.id === searchParams.get('vista')) ? searchParams.get('vista') : 'todos'
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creating, setCreating] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    listAlbums()
      .then(setAlbums)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  const byYear = useMemo(() => {
    const groups = new Map()
    albums.forEach((album) => groups.set(album.anio, [...(groups.get(album.anio) ?? []), album]))
    return [...groups.entries()].sort(([a], [b]) => b - a)
  }, [albums])

  const visible = tab === 'eventos' ? albums.filter((a) => a.categoria === 'evento') : albums
  const firstName = profile?.nombre?.split(' ')[0]

  const newAlbumButton = (
    <button type="button" onClick={() => setCreating(true)} className={accentButton}>
      <FolderPlus className="size-5" />
      <span className="hidden sm:inline">Nuevo álbum</span>
      <span className="sm:hidden">Nuevo</span>
    </button>
  )

  return (
    <div>
      <PageHeader
        title={firstName ? `Hola, ${firstName}` : 'Álbumes'}
        subtitle="Todos nuestros recuerdos, en un solo lugar."
        action={newAlbumButton}
      />

      <div role="tablist" className="scrollbar-none -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setSearchParams(id === 'todos' ? {} : { vista: id }, { replace: true })}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === id ? 'bg-tinta-900 text-crema-50' : 'bg-crema-50 text-tinta-700 shadow-suave hover:bg-crema-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }, (_, i) => (
            <AlbumCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : albums.length === 0 ? (
        <EmptyState icon={Images} title="Aún no hay álbumes" action={newAlbumButton}>
          Crea el primero: la última Navidad, un viaje o las travesuras de las mascotas.
        </EmptyState>
      ) : tab === 'anios' ? (
        <div className="space-y-10">
          {byYear.map(([year, items]) => (
            <section key={year}>
              <div className="mb-4 flex items-baseline gap-3">
                <h2 className="text-3xl font-semibold text-bosque-600">{year}</h2>
                <span className="text-sm text-tinta-500">{pluralize(items.length, 'álbum', 'álbumes')}</span>
                <div className="h-px flex-1 bg-crema-300" />
              </div>
              <AlbumGrid albums={items} />
            </section>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState icon={Images} title="No hay álbumes de eventos" action={newAlbumButton}>
          Cumpleaños, bodas, posadas… crea un álbum de tipo «Evento».
        </EmptyState>
      ) : (
        <AlbumGrid albums={visible} />
      )}

      <AlbumFormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={(album) => {
          setCreating(false)
          navigate(`/albumes/${album.id}`)
        }}
      />
    </div>
  )
}
