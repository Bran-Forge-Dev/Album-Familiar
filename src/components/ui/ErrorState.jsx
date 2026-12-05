import { CloudOff } from 'lucide-react'
import EmptyState from './EmptyState'
import { secondaryButton } from './styles'

export default function ErrorState({ onRetry, children = 'Revisa tu conexión e inténtalo otra vez.' }) {
  return (
    <EmptyState
      icon={CloudOff}
      title="Algo salió mal"
      action={
        onRetry && (
          <button type="button" onClick={onRetry} className={secondaryButton}>
            Reintentar
          </button>
        )
      }
    >
      {children}
    </EmptyState>
  )
}
