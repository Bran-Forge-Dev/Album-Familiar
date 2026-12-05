import StorageImage from '../ui/StorageImage'

export default function PhotoGrid({ photos, onSelect }) {
  return (
    <div className="columns-2 gap-2 sm:columns-3 sm:gap-3 lg:columns-4">
      {photos.map((photo, index) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onSelect(index)}
          className="group relative mb-2 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-crema-200 shadow-suave transition active:scale-[0.98] sm:mb-3"
        >
          <StorageImage
            path={photo.thumb_url || photo.image_url}
            alt={photo.caption ?? ''}
            natural
            imgClassName="transition duration-500 group-hover:scale-105"
          />
          {photo.caption && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-tinta-900/70 to-transparent p-3 pt-8 text-left opacity-0 transition group-hover:opacity-100">
              <p className="line-clamp-2 text-sm font-medium text-crema-50">{photo.caption}</p>
            </div>
          )}
        </button>
      ))}
    </div>
  )
}

export function PhotoGridSkeleton({ count = 8 }) {
  const heights = ['h-48', 'h-64', 'h-40', 'h-56']
  return (
    <div className="columns-2 gap-2 sm:columns-3 sm:gap-3 lg:columns-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`skeleton mb-2 break-inside-avoid rounded-2xl sm:mb-3 ${heights[i % heights.length]}`} />
      ))}
    </div>
  )
}

