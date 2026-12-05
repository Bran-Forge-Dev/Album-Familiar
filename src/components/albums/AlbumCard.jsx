import { Images } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CATEGORIAS } from '../../lib/constants'
import { pluralize } from '../../lib/format'
import StorageImage from '../ui/StorageImage'

export default function AlbumCard({ album }) {
  const categoria = CATEGORIAS[album.categoria] ?? CATEGORIAS.evento
  const Icon = categoria.icon

  return (
    <Link
      to={`/albumes/${album.id}`}
      className="group block overflow-hidden rounded-3xl bg-crema-50 shadow-suave transition duration-300 hover:-translate-y-0.5 hover:shadow-elevada active:scale-[0.98]"
    >
      <div className="relative aspect-[4/3]">
        {album.coverPath ? (
          <StorageImage
            path={album.coverPath}
            alt={album.titulo}
            className="h-full w-full"
            imgClassName="transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-crema-200 to-dorado-100 text-dorado-500">
            <Icon className="size-10 opacity-70" />
          </div>
        )}
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${categoria.badge}`}
        >
          <Icon className="size-3.5" />
          {categoria.label}
        </span>
      </div>
      <div className="p-4">
        <h3 className="truncate text-lg font-semibold text-tinta-900">{album.titulo}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-tinta-500">
          <span>{album.anio}</span>
          <span aria-hidden="true">·</span>
          <Images className="size-3.5" />
          <span>{pluralize(album.photoCount, 'foto')}</span>
        </p>
      </div>
    </Link>
  )
}

export function AlbumCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl bg-crema-50 shadow-suave">
      <div className="skeleton aspect-[4/3]" />
      <div className="space-y-2 p-4">
        <div className="skeleton h-5 w-2/3 rounded-full" />
        <div className="skeleton h-4 w-1/3 rounded-full" />
      </div>
    </div>
  )
}
