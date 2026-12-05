import Logo from './Logo'

export default function FullScreenLoader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-crema-100">
      <Logo className="size-14 animate-pulse" />
      <p className="font-display text-lg text-tinta-700">Abriendo el álbum…</p>
    </div>
  )
}
