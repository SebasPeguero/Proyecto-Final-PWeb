import { useRef, useState } from 'react';
import { processPostImage } from '../../services/imageService';
import { Avatar } from '../common/Avatar';

const POST_CATEGORIES = ['General', 'React + ES6', 'Firebase Auth', 'UI / Diseño', 'Proyecto Final'];

export function PostComposer({ user, isPublishing, onPublish, onNotify }) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [attachedImage, setAttachedImage] = useState(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelection = async (file) => {
    if (!file) {
      return;
    }
    setIsProcessingImage(true);
    try {
      const processed = await processPostImage(file);
      setAttachedImage(processed);
    } catch (err) {
      onNotify(err.message || 'No se pudo procesar la imagen.', 'error');
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer?.files?.[0];
    if (droppedFile) {
      handleFileSelection(droppedFile);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await onPublish({
        content,
        category,
        image: attachedImage
      });
      setContent('');
      setAttachedImage(null);
      setCategory('General');
      onNotify('Publicación compartida en el muro.', 'success');
    } catch (err) {
      onNotify(err.message || 'No se pudo publicar el post.', 'error');
    }
  };

  return (
    <form
      className={`composer-card ${isDragging ? 'is-dragging' : ''}`}
      onSubmit={handleSubmit}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      noValidate
    >
      <div className="composer-header">
        <div className="composer-author">
          <Avatar
            nombre={user.nombre}
            apellido={user.apellido}
            seed={user.usuario}
            size="sm"
            forceTone="tone-primary"
          />
          <div className="composer-author-meta">
            <span className="author-name">
              {user.nombre} {user.apellido}
            </span>
            <span className="author-handle">@{user.usuario}</span>
          </div>
        </div>

        <span className="status-pill">Sesión activa</span>
      </div>

      <label htmlFor="composer-post-text" className="sr-only">
        Escribe una nueva publicación
      </label>
      <textarea
        id="composer-post-text"
        rows={3}
        className="composer-textarea"
        placeholder="Comparte una idea, avance de proyecto, fotografía o comentario con la comunidad..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="composer-categories" role="group" aria-label="Tema de la publicación">
        <span className="composer-categories-label">Tema:</span>
        {POST_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            className={`category-chip ${category === item ? 'is-active' : ''}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {attachedImage ? (
        <div className="media-preview-box">
          <div className="media-preview-image-wrap">
            <img
              src={attachedImage.dataUrl}
              alt="Vista previa de la foto adjunta"
              className="media-preview-image"
            />
          </div>
          <div className="media-preview-bar">
            <span className="media-preview-info">
              <span className="material-symbols-outlined" aria-hidden="true">
                image
              </span>
              <span>
                {attachedImage.fileName} · {attachedImage.width}×{attachedImage.height}px · {attachedImage.sizeKb} KB
              </span>
            </span>

            <button
              type="button"
              className="btn-remove-media"
              onClick={() => setAttachedImage(null)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                delete
              </span>
              <span>Quitar foto</span>
            </button>
          </div>
        </div>
      ) : null}

      <div className="composer-footer">
        <div className="composer-tools">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => handleFileSelection(e.target.files?.[0])}
          />

          <button
            type="button"
            className="btn-upload-photo"
            disabled={isProcessingImage || isPublishing}
            onClick={() => fileInputRef.current?.click()}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              add_photo_alternate
            </span>
            <span>
              {isProcessingImage
                ? 'Optimizando foto...'
                : attachedImage
                  ? 'Cambiar foto'
                  : 'Subir foto'}
            </span>
          </button>

          <span className="composer-visibility-note">Visible para todos los visitantes</span>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isPublishing || isProcessingImage}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            send
          </span>
          <span>{isPublishing ? 'Publicando...' : 'Publicar post'}</span>
        </button>
      </div>
    </form>
  );
}
