import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { inputClass } from '../ui/styles'

const STATUS_LABEL = {
  compressing: 'Comprimiendo…',
  uploading: 'Subiendo…',
  saving: 'Guardando…',
}

export default function UploadItem({ item, locked, onChange, onRemove }) {
  const busy = Boolean(STATUS_LABEL[item.status])
  const done = item.status === 'done'

  return (
    <li className="flex gap-3 rounded-3xl bg-white p-3 shadow-suave">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-crema-200 sm:size-28">
        <img src={item.preview} alt="" className="size-full object-cover" />
        {(busy || done) && (
          <div className="absolute inset-0 flex items-center justify-center bg-tinta-900/35">
            {done ? (
              <CheckCircle2 className="size-8 text-crema-50" />
            ) : (
              <span className="font-sans text-lg font-bold text-crema-50">{Math.round(item.progress)}%</span>
            )}
          </div>
        )}
        {!locked && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Quitar foto"
            className="absolute top-1.5 right-1.5 rounded-full bg-tinta-900/60 p-1 text-crema-50 transition hover:bg-tinta-900/80"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <textarea
          value={item.caption}
          onChange={(e) => onChange({ caption: e.target.value })}
          disabled={locked}
          rows={2}
          maxLength={500}
          placeholder="Cuenta la anécdota…"
          className={`${inputClass} resize-none px-3 py-2 text-sm`}
        />
        <input
          type="date"
          value={item.fecha}
          onChange={(e) => onChange({ fecha: e.target.value })}
          disabled={locked}
          aria-label="Fecha de la foto"
          className={`${inputClass} px-3 py-2 text-sm`}
        />
        {busy && (
          <div className="mt-auto">
            <div className="h-1.5 overflow-hidden rounded-full bg-crema-200">
              <div className="h-full rounded-full bg-bosque-500 transition-all duration-300" style={{ width: `${item.progress}%` }} />
            </div>
            <p className="mt-1 text-xs font-semibold text-tinta-500">{STATUS_LABEL[item.status]}</p>
          </div>
        )}
        {item.status === 'error' && (
          <p className="flex items-start gap-1.5 text-xs font-semibold text-terracota-600">
            <AlertCircle className="mt-px size-3.5 shrink-0" />
            {item.error}
          </p>
        )}
      </div>
    </li>
  )
}
