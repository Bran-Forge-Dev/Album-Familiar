import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIAS } from '../../lib/constants'
import { createAlbum, updateAlbum } from '../../services/albums'
import Modal from '../ui/Modal'
import Spinner from '../ui/Spinner'
import { inputClass, labelClass, primaryButton } from '../ui/styles'

const CURRENT_YEAR = new Date().getFullYear()

function AlbumForm({ album, onSaved }) {
  const { user } = useAuth()
  const [titulo, setTitulo] = useState(album?.titulo ?? '')
  const [descripcion, setDescripcion] = useState(album?.descripcion ?? '')
  const [categoria, setCategoria] = useState(album?.categoria ?? 'evento')
  const [anio, setAnio] = useState(album?.anio ?? CURRENT_YEAR)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const values = { titulo: titulo.trim(), descripcion: descripcion.trim() || null, categoria, anio: Number(anio) }
    try {
      const saved = album ? { ...album, ...(await updateAlbum(album.id, values)) } : await createAlbum(values, user.id)
      onSaved(saved)
    } catch {
      setError('No se pudo guardar el álbum. Intenta de nuevo.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className={labelClass}>Título</span>
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
          maxLength={80}
          autoFocus
          placeholder="Navidad en casa de los abuelos"
          className={inputClass}
        />
      </label>

      <div>
        <span className={labelClass}>Tipo de álbum</span>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(CATEGORIAS).map(([value, { label, icon: Icon }]) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategoria(value)}
              aria-pressed={categoria === value}
              className={`flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 text-sm font-semibold transition ${
                categoria === value
                  ? 'border-bosque-500 bg-bosque-50 text-bosque-700'
                  : 'border-crema-300 bg-white text-tinta-700 hover:bg-crema-100'
              }`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className={labelClass}>Año</span>
        <input
          type="number"
          inputMode="numeric"
          min={1900}
          max={CURRENT_YEAR + 1}
          value={anio}
          onChange={(e) => setAnio(e.target.value)}
          required
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className={labelClass}>
          Descripción <span className="font-normal text-tinta-500">(opcional)</span>
        </span>
        <textarea
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="¿De qué se trata este álbum?"
          className={`${inputClass} resize-none`}
        />
      </label>

      {error && <p className="rounded-2xl bg-terracota-50 px-4 py-3 text-sm font-medium text-terracota-600">{error}</p>}

      <button type="submit" disabled={saving || !titulo.trim()} className={`${primaryButton} w-full`}>
        {saving && <Spinner />}
        {album ? 'Guardar cambios' : 'Crear álbum'}
      </button>
    </form>
  )
}

export default function AlbumFormModal({ open, onClose, album, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} title={album ? 'Editar álbum' : 'Nuevo álbum'}>
      {open && <AlbumForm album={album} onSaved={onSaved} />}
    </Modal>
  )
}
