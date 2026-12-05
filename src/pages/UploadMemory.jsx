import { CheckCircle2, ImagePlus, Plus, UploadCloud } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AlbumFormModal from '../components/albums/AlbumFormModal'
import PetChips from '../components/pets/PetChips'
import UploadItem from '../components/upload/UploadItem'
import PageHeader from '../components/ui/PageHeader'
import Spinner from '../components/ui/Spinner'
import { inputClass, labelClass, primaryButton, secondaryButton } from '../components/ui/styles'
import { useAuth } from '../context/AuthContext'
import { pluralize, toDateInputValue } from '../lib/format'
import { compressImage, readPhotoDate, removeFiles, uploadFile } from '../lib/storage'
import { listAlbums } from '../services/albums'
import { listPets } from '../services/pets'
import { createPhoto } from '../services/photos'

const MAX_FILES = 30
const ACCEPTED = 'image/jpeg,image/png,image/webp,image/heic,image/heif'

function describeError(err) {
  const message = String(err?.message ?? '')
  if (/heic|heif|decode|load image|not an image/i.test(message)) return 'Formato no compatible. Prueba con JPG o PNG.'
  if (/size|exceeded|too large/i.test(message)) return 'La foto es demasiado grande.'
  if (/fetch|network/i.test(message)) return 'Sin conexión. Intenta de nuevo.'
  return 'No se pudo subir esta foto.'
}

export default function UploadMemory() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const fileInput = useRef(null)
  const itemsRef = useRef([])

  const [albums, setAlbums] = useState([])
  const [pets, setPets] = useState([])
  const [loadingData, setLoadingData] = useState(true)
  const [albumId, setAlbumId] = useState(searchParams.get('album') ?? '')
  const [creatingAlbum, setCreatingAlbum] = useState(false)
  const [petIds, setPetIds] = useState([])
  const [items, setItems] = useState([])
  const [uploading, setUploading] = useState(false)
  const [finished, setFinished] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    itemsRef.current = items
  }, [items])

  useEffect(() => {
    let active = true
    Promise.all([listAlbums(), listPets()])
      .then(([albumData, petData]) => {
        if (!active) return
        setAlbums(albumData)
        setPets(petData)
        setAlbumId((current) => (albumData.some((a) => a.id === current) ? current : (albumData[0]?.id ?? '')))
      })
      .catch(() => active && setNotice('No se pudieron cargar los álbumes. Recarga la página.'))
      .finally(() => active && setLoadingData(false))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => () => itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview)), [])

  function patchItem(id, changes) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  }

  async function addFiles(fileList) {
    const files = [...fileList].filter((file) => file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name))
    const room = MAX_FILES - items.length
    if (files.length > room) setNotice(`Puedes subir hasta ${MAX_FILES} fotos a la vez.`)
    const today = toDateInputValue()
    const added = files.slice(0, Math.max(room, 0)).map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      caption: '',
      fecha: today,
      status: 'pending',
      progress: 0,
      error: '',
    }))
    if (!added.length) return
    setFinished(false)
    setItems((list) => [...list, ...added])
    for (const item of added) {
      const date = await readPhotoDate(item.file)
      if (date) patchItem(item.id, { fecha: toDateInputValue(date) })
    }
  }

  function removeItem(id) {
    setItems((list) => {
      const target = list.find((item) => item.id === id)
      if (target) URL.revokeObjectURL(target.preview)
      return list.filter((item) => item.id !== id)
    })
  }

  function togglePet(id) {
    setPetIds((list) => (list.includes(id) ? list.filter((p) => p !== id) : [...list, id]))
  }

  async function uploadOne(item) {
    const uploaded = []
    try {
      patchItem(item.id, { status: 'compressing', progress: 2, error: '' })
      const full = await compressImage(item.file, 'full', (p) => patchItem(item.id, { progress: 2 + p * 0.5 }))
      const thumb = await compressImage(full, 'thumb')
      patchItem(item.id, { status: 'uploading', progress: 60 })

      const base = `${user.id}/${albumId}/${crypto.randomUUID()}`
      uploaded.push(await uploadFile(full, `${base}.jpg`))
      patchItem(item.id, { progress: 82 })
      uploaded.push(await uploadFile(thumb, `${base}_thumb.jpg`))

      patchItem(item.id, { status: 'saving', progress: 92 })
      await createPhoto({
        albumId,
        userId: user.id,
        imagePath: uploaded[0],
        thumbPath: uploaded[1],
        caption: item.caption.trim(),
        fechaTomada: item.fecha,
        petIds,
      })
      patchItem(item.id, { status: 'done', progress: 100 })
      return true
    } catch (err) {
      await removeFiles(uploaded).catch(() => {})
      patchItem(item.id, { status: 'error', progress: 0, error: describeError(err) })
      return false
    }
  }

  async function handleUpload() {
    if (!albumId) return
    setUploading(true)
    setNotice('')
    const queue = items.filter((item) => item.status !== 'done')
    let failed = 0
    for (const item of queue) {
      if (!(await uploadOne(item))) failed += 1
    }
    setUploading(false)
    if (failed) setNotice(`${pluralize(failed, 'foto')} no se ${failed === 1 ? 'pudo' : 'pudieron'} subir. Puedes reintentar.`)
    else setFinished(true)
  }

  function handleAlbumCreated(album) {
    setAlbums((list) => [{ ...album, photoCount: 0, coverPath: null }, ...list])
    setAlbumId(album.id)
    setCreatingAlbum(false)
  }

  function startOver() {
    items.forEach((item) => URL.revokeObjectURL(item.preview))
    setItems([])
    setFinished(false)
  }

  const pendingCount = items.filter((item) => item.status !== 'done').length
  const doneCount = items.length - pendingCount
  const overall = items.length ? items.reduce((sum, item) => sum + item.progress, 0) / items.length : 0
  const selectedAlbum = albums.find((a) => a.id === albumId)

  if (finished && items.length) {
    return (
      <div className="mx-auto max-w-lg animate-fade-in py-10 text-center">
        <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-full bg-bosque-50 text-bosque-500">
          <CheckCircle2 className="size-10" />
        </div>
        <h1 className="text-3xl font-semibold">¡Recuerdos guardados!</h1>
        <p className="mt-2 text-tinta-500">
          Subiste {pluralize(doneCount, 'foto')} a «{selectedAlbum?.titulo}».
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to={`/albumes/${albumId}`} className={primaryButton}>
            Ver álbum
          </Link>
          <button type="button" onClick={startOver} className={secondaryButton}>
            Subir más fotos
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-in">
      <PageHeader title="Subir recuerdo" subtitle="Comparte tus fotos con toda la familia." />

      <div className="space-y-6">
        <section>
          <label htmlFor="album" className={labelClass}>
            Álbum
          </label>
          <div className="flex gap-2">
            {loadingData ? (
              <div className="skeleton h-12 flex-1 rounded-2xl" />
            ) : (
              <select
                id="album"
                value={albumId}
                onChange={(e) => setAlbumId(e.target.value)}
                disabled={uploading}
                className={`${inputClass} flex-1`}
              >
                {!albums.length && <option value="">Primero crea un álbum</option>}
                {albums.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.titulo} · {album.anio}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setCreatingAlbum(true)}
              disabled={uploading}
              className={`${secondaryButton} shrink-0 px-4`}
            >
              <Plus className="size-5" />
              <span className="hidden sm:inline">Nuevo</span>
            </button>
          </div>
        </section>

        {pets.length > 0 && (
          <section>
            <span className={labelClass}>
              ¿Quién sale en las fotos? <span className="font-normal text-tinta-500">(se aplica a todas)</span>
            </span>
            <PetChips pets={pets} selected={petIds} onToggle={togglePet} disabled={uploading} />
          </section>
        )}

        <section>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED}
            multiple
            hidden
            onChange={(e) => {
              addFiles(e.target.files)
              e.target.value = ''
            }}
          />
          {items.length === 0 ? (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                addFiles(e.dataTransfer.files)
              }}
              className="flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-crema-300 bg-crema-50 px-6 py-14 text-center transition hover:border-bosque-500 hover:bg-bosque-50"
            >
              <span className="flex size-16 items-center justify-center rounded-full bg-terracota-50 text-terracota-500">
                <ImagePlus className="size-8" />
              </span>
              <span className="font-display text-xl font-semibold">Elige tus fotos</span>
              <span className="text-sm text-tinta-500">Hasta {MAX_FILES} a la vez. Se comprimen antes de subir.</span>
            </button>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between">
                <span className="font-semibold text-tinta-700">{pluralize(items.length, 'foto')}</span>
                {!uploading && items.length < MAX_FILES && (
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="flex items-center gap-1.5 text-sm font-bold text-bosque-600 hover:text-bosque-700"
                  >
                    <Plus className="size-4" />
                    Agregar más
                  </button>
                )}
              </div>
              <ul className="space-y-3">
                {items.map((item) => (
                  <UploadItem
                    key={item.id}
                    item={item}
                    locked={uploading || item.status === 'done'}
                    onChange={(changes) => patchItem(item.id, changes)}
                    onRemove={() => removeItem(item.id)}
                  />
                ))}
              </ul>
            </>
          )}
        </section>

        {notice && <p className="rounded-2xl bg-terracota-50 px-4 py-3 text-sm font-medium text-terracota-600">{notice}</p>}

        {items.length > 0 && (
          <div className="sticky bottom-24 z-10 rounded-3xl bg-crema-50/95 p-3 shadow-elevada backdrop-blur md:bottom-4">
            {uploading && (
              <div className="mb-3 h-2 overflow-hidden rounded-full bg-crema-200">
                <div className="h-full rounded-full bg-terracota-500 transition-all duration-300" style={{ width: `${overall}%` }} />
              </div>
            )}
            <button
              type="button"
              onClick={handleUpload}
              disabled={uploading || !albumId || !pendingCount}
              className={`${primaryButton} w-full`}
            >
              {uploading ? <Spinner /> : <UploadCloud className="size-5" />}
              {uploading
                ? `Subiendo ${doneCount + 1 > items.length ? items.length : doneCount + 1} de ${items.length}…`
                : `Subir ${pluralize(pendingCount, 'foto')}`}
            </button>
          </div>
        )}
      </div>

      <AlbumFormModal open={creatingAlbum} onClose={() => setCreatingAlbum(false)} onSaved={handleAlbumCreated} />
    </div>
  )
}
