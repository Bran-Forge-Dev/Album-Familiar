import { Camera, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PhotoGallery from '../components/photos/PhotoGallery'
import { PhotoGridSkeleton } from '../components/photos/PhotoGrid'
import Avatar from '../components/ui/Avatar'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import PageHeader from '../components/ui/PageHeader'
import { useAuth } from '../context/AuthContext'
import { pluralize } from '../lib/format'
import { listPhotos } from '../services/photos'
import { listProfilesWithCounts } from '../services/profiles'

export default function Family() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [members, setMembers] = useState([])
  const [loadingMembers, setLoadingMembers] = useState(true)
  const [membersError, setMembersError] = useState(null)
  const [photos, setPhotos] = useState([])
  const [loadingPhotos, setLoadingPhotos] = useState(false)
  const [photosError, setPhotosError] = useState(null)

  const selectedId = searchParams.get('miembro') ?? members.find((m) => m.photoCount > 0)?.id ?? members[0]?.id ?? null
  const selected = members.find((m) => m.id === selectedId)

  const loadMembers = useCallback(() => {
    setLoadingMembers(true)
    setMembersError(null)
    listProfilesWithCounts()
      .then(setMembers)
      .catch(setMembersError)
      .finally(() => setLoadingMembers(false))
  }, [])

  useEffect(loadMembers, [loadMembers])

  const loadPhotos = useCallback(() => {
    if (!selectedId) return undefined
    let active = true
    setLoadingPhotos(true)
    setPhotosError(null)
    listPhotos({ userId: selectedId })
      .then((data) => active && setPhotos(data))
      .catch((err) => active && setPhotosError(err))
      .finally(() => active && setLoadingPhotos(false))
    return () => {
      active = false
    }
  }, [selectedId])

  useEffect(loadPhotos, [loadPhotos])

  function handlePhotosChange(next) {
    setPhotos(next)
    setMembers((list) => list.map((m) => (m.id === selectedId ? { ...m, photoCount: next.length } : m)))
  }

  return (
    <div>
      <PageHeader title="Familia" subtitle="Los recuerdos que ha compartido cada quien." />

      {membersError ? (
        <ErrorState onRetry={loadMembers} />
      ) : (
        <>
          <div className="scrollbar-none -mx-4 mb-8 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0">
            {loadingMembers
              ? Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="flex w-20 shrink-0 flex-col items-center gap-2">
                    <div className="skeleton size-16 rounded-full" />
                    <div className="skeleton h-4 w-14 rounded-full" />
                  </div>
                ))
              : members.map((member) => {
                  const active = member.id === selectedId
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => setSearchParams({ miembro: member.id }, { replace: true })}
                      aria-pressed={active}
                      className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center transition active:scale-95"
                    >
                      <Avatar
                        path={member.avatar_url}
                        name={member.nombre}
                        size="lg"
                        className={`!ring-4 transition ${active ? '!ring-terracota-500' : '!ring-transparent opacity-80'}`}
                      />
                      <span className={`line-clamp-1 text-sm ${active ? 'font-bold text-tinta-900' : 'font-semibold text-tinta-500'}`}>
                        {member.id === user.id ? 'Yo' : member.nombre.split(' ')[0]}
                      </span>
                      <span className="text-xs text-tinta-500">{member.photoCount}</span>
                    </button>
                  )
                })}
          </div>

          {selected && (
            <h2 className="mb-4 text-2xl font-semibold">
              {selected.id === user.id ? 'Mis fotos' : `Fotos de ${selected.nombre}`}
              <span className="ml-2 font-sans text-base font-semibold text-tinta-500">
                {pluralize(selected.photoCount, 'foto')}
              </span>
            </h2>
          )}

          {loadingMembers || loadingPhotos ? (
            <PhotoGridSkeleton />
          ) : photosError ? (
            <ErrorState onRetry={loadPhotos} />
          ) : !members.length ? (
            <EmptyState icon={Users} title="Aún no hay familiares" />
          ) : photos.length === 0 ? (
            <EmptyState icon={Camera} title="Todavía no ha subido fotos">
              Cuando suba recuerdos, aparecerán aquí.
            </EmptyState>
          ) : (
            <PhotoGallery photos={photos} onPhotosChange={handlePhotosChange} showAlbum />
          )}
        </>
      )}
    </div>
  )
}
