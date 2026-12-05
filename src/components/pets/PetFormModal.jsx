import { Camera, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { removeFiles, uploadAvatar } from '../../lib/storage'
import { createPet, updatePet } from '../../services/pets'
import Avatar from '../ui/Avatar'
import Modal from '../ui/Modal'
import Spinner from '../ui/Spinner'
import { inputClass, labelClass, primaryButton } from '../ui/styles'

const CURRENT_YEAR = new Date().getFullYear()
const ESPECIES = ['Perro', 'Gato', 'Ave', 'Conejo', 'Pez', 'Tortuga', 'Hámster']

function PetForm({ pet, onSaved }) {
  const { user } = useAuth()
  const fileInput = useRef(null)
  const [nombre, setNombre] = useState(pet?.nombre ?? '')
  const [especie, setEspecie] = useState(pet?.especie ?? 'Perro')
  const [anio, setAnio] = useState(pet?.anio_llegada ?? '')
  const [bio, setBio] = useState(pet?.bio ?? '')
  const [memorial, setMemorial] = useState(pet?.es_memorial ?? false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  function handleFile(event) {
    const selected = event.target.files?.[0]
    event.target.value = ''
    if (!selected) return
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    let uploaded = null
    try {
      if (file) uploaded = await uploadAvatar(file, `${user.id}/pets`)
      const values = {
        nombre: nombre.trim(),
        especie: especie.trim(),
        anio_llegada: anio ? Number(anio) : null,
        bio: bio.trim() || null,
        es_memorial: memorial,
        ...(uploaded && { avatar_url: uploaded }),
      }
      const saved = pet ? { ...pet, ...(await updatePet(pet.id, values)) } : await createPet(values)
      if (uploaded && pet?.avatar_url) removeFiles([pet.avatar_url]).catch(() => {})
      onSaved(saved)
    } catch {
      if (uploaded) removeFiles([uploaded]).catch(() => {})
      setError('No se pudo guardar. Intenta de nuevo.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="relative rounded-full"
          aria-label="Elegir foto de la mascota"
        >
          {preview ? (
            <img src={preview} alt="" className="size-28 rounded-full object-cover ring-4 ring-crema-200" />
          ) : (
            <Avatar path={pet?.avatar_url} name={nombre || '?'} size="xl" className="!ring-4 !ring-crema-200" />
          )}
          <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full bg-terracota-500 text-crema-50 shadow-suave">
            <Camera className="size-4.5" />
          </span>
        </button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFile} />
      </div>

      <label className="block">
        <span className={labelClass}>Nombre</span>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
          maxLength={40}
          placeholder="Firulais"
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={labelClass}>Especie</span>
          <input
            value={especie}
            onChange={(e) => setEspecie(e.target.value)}
            required
            list="especies"
            maxLength={30}
            className={inputClass}
          />
          <datalist id="especies">
            {ESPECIES.map((e) => (
              <option key={e} value={e} />
            ))}
          </datalist>
        </label>
        <label className="block">
          <span className={labelClass}>Llegó en</span>
          <input
            type="number"
            inputMode="numeric"
            min={1950}
            max={CURRENT_YEAR}
            value={anio}
            onChange={(e) => setAnio(e.target.value)}
            placeholder={String(CURRENT_YEAR)}
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className={labelClass}>
          Su historia <span className="font-normal text-tinta-500">(opcional)</span>
        </span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          maxLength={600}
          placeholder="Le encanta robar calcetines y dormir al sol…"
          className={`${inputClass} resize-none`}
        />
      </label>

      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-crema-300 bg-white px-4 py-3">
        <input
          type="checkbox"
          checked={memorial}
          onChange={(e) => setMemorial(e.target.checked)}
          className="size-5 accent-dorado-500"
        />
        <span className="flex-1">
          <span className="flex items-center gap-1.5 font-semibold text-tinta-900">
            <Star className="size-4 fill-dorado-400 text-dorado-400" />
            In Memoriam
          </span>
          <span className="text-sm text-tinta-500">Para recordar a quienes ya no están con nosotros.</span>
        </span>
      </label>

      {error && <p className="rounded-2xl bg-terracota-50 px-4 py-3 text-sm font-medium text-terracota-600">{error}</p>}

      <button type="submit" disabled={saving || !nombre.trim() || !especie.trim()} className={`${primaryButton} w-full`}>
        {saving && <Spinner />}
        {pet ? 'Guardar cambios' : 'Registrar mascota'}
      </button>
    </form>
  )
}

export default function PetFormModal({ open, onClose, pet, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} title={pet ? `Editar a ${pet.nombre}` : 'Nueva mascota'}>
      {open && <PetForm pet={pet} onSaved={onSaved} />}
    </Modal>
  )
}
