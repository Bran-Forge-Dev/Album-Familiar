export default function Logo({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#3f6b4f" />
      <rect x="14" y="16" width="36" height="32" rx="6" fill="#fbf6ec" />
      <circle cx="25" cy="27" r="4" fill="#c99a3b" />
      <path d="M16 44l10-10 7 7 6-5 9 8v1a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3z" fill="#c76f4b" />
    </svg>
  )
}
