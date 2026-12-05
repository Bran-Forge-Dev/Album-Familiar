import { Camera, Check, LogOut, ShieldCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import Avatar from '../components/ui/Avatar'
import PageHeader from '../components/ui/PageHeader'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { removeFiles, uploadAvatar } from '../lib/storage'

export default function Profile() {
  const { user, profile, isAdmin, updateProfile, signOut } = useAuth()
  const fileInput = useRef(null)
  const [nombre, setNombre] = useState(profile?.nombre ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState(null)

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setMessage(null)
    try {
      const previous = profile?.avatar_url
      const path = await uploadAvatar(file, `${user.id}/avatars`)
      await updateProfile({ avatar_url: path })
      if (previous) removeFiles([previous]).catch(() => {})
      setMessage({ type: 'ok', text: '¡Foto actualizada!' })
    } catch {
      setMessage({ type: 'error', text: 'No se pudo subir la foto. Intenta con otra imagen.' })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = nombre.trim()
    if (!trimmed) return
    setSaving(true)
    setMessage(null)
    try {
      await updateProfile({ nombre: trimmed })
      setMessage({ type: 'ok', text: 'Cambios guardados.' })
    } catch {
      setMessage({ type: 'error', text: 'No se pudieron guardar los cambios.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Mi perfil" subtitle="Así te verá la familia en el álbum." />

      <div className="rounded-3xl bg-crema-50 p-6 shadow-suave">
        <div className="flex flex-col items-center">
          <div className="relative">
            <Avatar path={profile?.avatar_url} name={profile?.nombre} size="xl" />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              aria-label="Cambiar foto de perfil"
              className="absolute right-0 bottom-0 flex size-10 items-center justify-center rounded-full bg-terracota-500 text-crema-50 shadow-suave ring-4 ring-crema-50 transition hover:bg-terracota-600 active:scale-90 disabled:opacity-70"
            >
              {uploading ? <Spinner className="size-4" /> : <Camera className="size-4" />}
            </button>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>
          <p className="mt-3 text-sm text-tinta-500">{user?.email}</p>
          {isAdmin && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-dorado-100 px-3 py-1 text-xs font-bold text-dorado-500">
              <ShieldCheck className="size-3.5" /> Administrador
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-tinta-700">Nombre</span>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              maxLength={60}
              placeholder="¿Cómo te dice la familia?"
              className="w-full rounded-2xl border border-crema-300 bg-white px-4 py-3 text-base outline-none transition focus:border-bosque-500 focus:ring-4 focus:ring-bosque-100"
            />
          </label>

          {message && (
            <p
              role="status"
              className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                message.type === 'ok' ? 'bg-bosque-50 text-bosque-700' : 'bg-terracota-50 text-terracota-600'
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !nombre.trim() || nombre.trim() === profile?.nombre}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-bosque-500 py-3 font-bold text-crema-50 transition hover:bg-bosque-600 active:scale-[0.98] disabled:opacity-50"
          >
            {saving ? <Spinner /> : <Check className="size-5" />}
            Guardar cambios
          </button>
        </form>
      </div>

      <button
        type="button"
        onClick={signOut}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-crema-300 py-3 font-semibold text-tinta-700 transition hover:bg-crema-200"
      >
        <LogOut className="size-5" />
        Cerrar sesión
      </button>
    </div>
  )
}
