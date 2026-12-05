import { Sparkles } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'

export default function ComingSoon({ title, subtitle }) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <EmptyState icon={Sparkles} title="Muy pronto">
        Esta sección se está preparando con mucho cariño.
      </EmptyState>
    </div>
  )
}
