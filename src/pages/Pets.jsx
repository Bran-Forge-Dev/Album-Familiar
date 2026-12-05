import { PawPrint, Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PetCard, { PetCardSkeleton } from '../components/pets/PetCard'
import PetFormModal from '../components/pets/PetFormModal'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import PageHeader from '../components/ui/PageHeader'
import { accentButton } from '../components/ui/styles'
import { listPets } from '../services/pets'

const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5'

export default function Pets() {
  const navigate = useNavigate()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creating, setCreating] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    listPets()
      .then(setPets)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  const addButton = (
    <button type="button" onClick={() => setCreating(true)} className={accentButton}>
      <Plus className="size-5" />
      <span className="hidden sm:inline">Nueva mascota</span>
      <span className="sm:hidden">Nueva</span>
    </button>
  )

  const living = pets.filter((p) => !p.es_memorial)
  const memorial = pets.filter((p) => p.es_memorial)

  return (
    <div>
      <PageHeader title="Nuestros Peludos" subtitle="Los miembros de cuatro patas de la familia." action={addButton} />

      {loading ? (
        <div className={GRID}>
          {Array.from({ length: 4 }, (_, i) => (
            <PetCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState onRetry={load} />
      ) : pets.length === 0 ? (
        <EmptyState icon={PawPrint} title="Aún no hay peludos" action={addButton}>
          Registra a las mascotas de la familia para etiquetarlas en las fotos.
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {living.length > 0 && (
            <div className={GRID}>
              {living.map((pet) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          )}
          {memorial.length > 0 && (
            <section>
              <h2 className="mb-1 text-2xl font-semibold text-dorado-500">Siempre en nuestro corazón</h2>
              <p className="mb-4 text-sm text-tinta-500">Los que ya cruzaron el puente del arcoíris.</p>
              <div className={GRID}>
                {memorial.map((pet) => (
                  <PetCard key={pet.id} pet={pet} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <PetFormModal open={creating} onClose={() => setCreating(false)} onSaved={(pet) => navigate(`/mascotas/${pet.id}`)} />
    </div>
  )
}
