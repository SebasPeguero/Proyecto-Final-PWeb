import { useEffect } from 'react';

export function ImageLightbox({ media, onClose }) {
  useEffect(() => {
    if (!media) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [media, onClose]);

  if (!media) {
    return null;
  }

  return (
    <div
      className="lightbox-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Vista ampliada de imagen"
      onClick={onClose}
    >
      <button
        type="button"
        className="lightbox-close"
        aria-label="Cerrar imagen"
        onClick={onClose}
      >
        <span className="material-symbols-outlined">close</span>
      </button>

      <img
        src={media.src}
        alt={media.alt || 'Imagen publicada en el muro'}
        className="lightbox-image"
        onClick={(e) => e.stopPropagation()}
      />

      {media.caption ? <p className="lightbox-caption">{media.caption}</p> : null}
    </div>
  );
}
