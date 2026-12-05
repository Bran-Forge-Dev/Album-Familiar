import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState'

export default function NotFound() {
  return (
    <EmptyState
      icon={Compass}
      title="Esta página no existe"
      action={
        <Link to="/" className="rounded-full bg-bosque-500 px-5 py-2.5 font-bold text-crema-50">
          Volver a los álbumes
        </Link>
      }
    >
      Puede que el enlace esté mal o que el recuerdo se haya movido.
    </EmptyState>
  )
}
