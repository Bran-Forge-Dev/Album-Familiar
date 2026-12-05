import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { useSignedUrl } from '../../hooks/useSignedUrl'

export default function StorageImage({ path, alt = '', className = '', imgClassName = '', ...props }) {
  const { url, error } = useSignedUrl(path)
  const [loadedUrl, setLoadedUrl] = useState(null)
  const loaded = url && loadedUrl === url

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && !error && <div className="skeleton absolute inset-0" />}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-crema-200 text-tinta-500">
          <ImageOff className="size-6" />
        </div>
      )}
      {url && (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoadedUrl(url)}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
          {...props}
        />
      )}
    </div>
  )
}
