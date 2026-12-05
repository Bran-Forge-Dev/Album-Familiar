import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { pluralize } from '../../lib/format'
import Avatar from '../ui/Avatar'

export function MemorialBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-dorado-100 px-2.5 py-1 text-xs font-bold text-dorado-500 ${className}`}
    >
      <Star className="size-3.5 fill-dorado-400 text-dorado-400" />
      In Memoriam
    </span>
  )
}

export default function PetCard({ pet }) {
  return (
    <Link
      to={`/mascotas/${pet.id}`}
      className="group flex flex-col items-center rounded-3xl bg-crema-50 px-3 pt-5 pb-4 text-center shadow-suave transition duration-300 hover:-translate-y-0.5 hover:shadow-elevada active:scale-[0.98]"
    >
      <div className="relative">
        <Avatar
          path={pet.avatar_url}
          name={pet.nombre}
          size="xl"
          className={`!size-24 !ring-4 sm:!size-28 ${pet.es_memorial ? '!ring-dorado-400/60 grayscale-[35%]' : '!ring-crema-200'}`}
        />
        {pet.es_memorial && (
          <span
            className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full bg-crema-50 shadow-suave"
            aria-label="In Memoriam"
            title="In Memoriam"
          >
            <Star className="size-4.5 fill-dorado-400 text-dorado-400" />
          </span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-1 text-xl font-semibold">{pet.nombre}</h3>
      <p className="text-sm text-tinta-500">
        {pet.especie}
        {pet.anio_llegada ? ` · desde ${pet.anio_llegada}` : ''}
      </p>
      <p className="mt-1 text-xs font-semibold text-tinta-500">{pluralize(pet.photoCount ?? 0, 'foto')}</p>
    </Link>
  )
}

export function PetCardSkeleton() {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-crema-50 px-3 pt-5 pb-4 shadow-suave">
      <div className="skeleton size-24 rounded-full sm:size-28" />
      <div className="skeleton mt-3 h-6 w-2/3 rounded-full" />
      <div className="skeleton mt-2 h-4 w-1/2 rounded-full" />
    </div>
  )
}
