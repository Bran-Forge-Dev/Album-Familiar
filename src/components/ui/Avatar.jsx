import StorageImage from './StorageImage'

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-16 text-xl',
  xl: 'size-28 text-4xl',
}

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export default function Avatar({ path, name, size = 'md', className = '' }) {
  const sizeClass = SIZES[size] ?? SIZES.md
  if (path) {
    return <StorageImage path={path} alt={name} className={`${sizeClass} shrink-0 rounded-full ring-2 ring-crema-50 ${className}`} />
  }
  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-bosque-100 font-display font-semibold text-bosque-700 ring-2 ring-crema-50 ${className}`}
      aria-label={name}
    >
      {initials(name) || '?'}
    </div>
  )
}
