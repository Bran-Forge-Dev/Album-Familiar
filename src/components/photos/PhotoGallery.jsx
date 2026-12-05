import { useState } from 'react'
import Lightbox from './Lightbox'
import PhotoGrid from './PhotoGrid'

export default function PhotoGallery({ photos, onPhotosChange, album, onSetCover, showAlbum = false }) {
  const [openIndex, setOpenIndex] = useState(null)

  function handleUpdated(updated) {
    onPhotosChange(photos.map((p) => (p.id === updated.id ? updated : p)))
  }

  function handleDeleted(deleted) {
    const next = photos.filter((p) => p.id !== deleted.id)
    onPhotosChange(next)
    if (!next.length) setOpenIndex(null)
    else setOpenIndex((i) => Math.min(i, next.length - 1))
  }

  return (
    <>
      <PhotoGrid photos={photos} onSelect={setOpenIndex} />
      {openIndex !== null && (
        <Lightbox
          photos={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          onPhotoUpdated={handleUpdated}
          onPhotoDeleted={handleDeleted}
          album={album}
          onSetCover={onSetCover}
          showAlbum={showAlbum}
        />
      )}
    </>
  )
}
