import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'

type PhotoGalleryProps = { photos: readonly string[] }

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [activePhoto, setActivePhoto] = useState<number | null>(null)

  useEffect(() => {
    if (activePhoto === null) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setActivePhoto(null)
      if (event.key === 'ArrowRight') setActivePhoto((current) => current === null ? null : (current + 1) % photos.length)
      if (event.key === 'ArrowLeft') setActivePhoto((current) => current === null ? null : (current - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activePhoto, photos.length])

  return (
    <>
      <div className="gallery-grid">
        {photos.map((photo, index) => (
          <button
            className={`gallery-image gallery-image-${index + 1}`}
            key={photo}
            type="button"
            aria-label={`View wedding photo ${index + 1}`}
            onClick={() => setActivePhoto(index)}
          >
            <img src={photo} alt={`A moment from the couple's story, ${index + 1}`} loading="lazy" />
            <span className="gallery-image-index">0{index + 1}</span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {activePhoto !== null && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Wedding photo gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
          >
            <button className="lightbox-close icon-button" type="button" aria-label="Close gallery" onClick={() => setActivePhoto(null)}><X /></button>
            <button className="lightbox-arrow lightbox-prev icon-button" type="button" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); setActivePhoto((activePhoto - 1 + photos.length) % photos.length) }}><ArrowLeft /></button>
            <motion.img
              key={photos[activePhoto]}
              src={photos[activePhoto]}
              alt={`Wedding gallery photo ${activePhoto + 1}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(event) => event.stopPropagation()}
            />
            <button className="lightbox-arrow lightbox-next icon-button" type="button" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); setActivePhoto((activePhoto + 1) % photos.length) }}><ArrowRight /></button>
            <span className="lightbox-count">{String(activePhoto + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
