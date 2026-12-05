import Logo from '../components/ui/Logo'

export default function ConfigMissing() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-crema-100 px-6">
      <div className="max-w-md rounded-3xl bg-crema-50 p-8 text-center shadow-elevada">
        <Logo className="mx-auto mb-4 size-14" />
        <h1 className="text-2xl font-semibold">Falta configurar Supabase</h1>
        <p className="mt-3 text-tinta-500">
          Copia <code className="rounded bg-crema-200 px-1.5">.env.example</code> a{' '}
          <code className="rounded bg-crema-200 px-1.5">.env</code> y llena{' '}
          <code className="rounded bg-crema-200 px-1.5">VITE_SUPABASE_URL</code> y{' '}
          <code className="rounded bg-crema-200 px-1.5">VITE_SUPABASE_ANON_KEY</code>.
        </p>
      </div>
    </div>
  )
}
