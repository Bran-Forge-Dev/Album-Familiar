import { Check, Star } from 'lucide-react'
import Avatar from '../ui/Avatar'

export default function PetChips({ pets, selected, onToggle, disabled = false }) {
  return (
    <div className="flex flex-wrap gap-2">
      {pets.map((pet) => {
        const active = selected.includes(pet.id)
        return (
          <button
            key={pet.id}
            type="button"
            disabled={disabled}
            onClick={() => onToggle(pet.id)}
            aria-pressed={active}
            className={`flex items-center gap-2 rounded-full border py-1 pr-3.5 pl-1 text-sm font-semibold transition active:scale-95 disabled:opacity-60 ${
              active
                ? 'border-bosque-500 bg-bosque-500 text-crema-50'
                : 'border-crema-300 bg-white text-tinta-700 hover:bg-crema-100'
            }`}
          >
            <span className="relative">
              <Avatar path={pet.avatar_url} name={pet.nombre} size="sm" />
              {active && (
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-bosque-700/60">
                  <Check className="size-4" />
                </span>
              )}
            </span>
            {pet.nombre}
            {pet.es_memorial && <Star className="size-3.5 fill-dorado-400 text-dorado-400" aria-label="In memoriam" />}
          </button>
        )
      })}
    </div>
  )
}
