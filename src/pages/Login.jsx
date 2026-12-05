import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { session, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : '/'
  if (session) return <Navigate to={redirectTo} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-crema-100 px-5 py-10">
      <div className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-dorado-100 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full bg-bosque-100 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo className="mb-4 size-16 drop-shadow" />
          <h1 className="text-4xl font-semibold text-tinta-900">Álbum Familiar</h1>
          <p className="mt-2 text-tinta-500">Nuestros recuerdos, todos en un solo lugar.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-crema-50 p-6 shadow-elevada">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-tinta-700">Correo</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-tinta-500" />
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full rounded-2xl border border-crema-300 bg-white py-3 pr-4 pl-11 text-base outline-none transition focus:border-bosque-500 focus:ring-4 focus:ring-bosque-100"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-tinta-700">Contraseña</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-tinta-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-crema-300 bg-white py-3 pr-12 pl-11 text-base outline-none transition focus:border-bosque-500 focus:ring-4 focus:ring-bosque-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2 text-tinta-500 hover:bg-crema-200"
              >
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="rounded-2xl bg-terracota-50 px-4 py-3 text-sm font-medium text-terracota-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-bosque-500 py-3.5 text-base font-bold text-crema-50 shadow-suave transition hover:bg-bosque-600 active:scale-[0.98] disabled:opacity-70"
          >
            {submitting && <Spinner />}
            {submitting ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-tinta-500">
          ¿No tienes cuenta u olvidaste tu contraseña? Pídele ayuda al administrador de la familia.
        </p>
      </div>
    </div>
  )
}
