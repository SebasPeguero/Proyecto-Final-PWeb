export function GuestBanner({ onOpenAuth }) {
  return (
    <div className="guest-banner">
      <div className="guest-banner-copy">
        <div className="guest-banner-heading">
          <span className="material-symbols-outlined guest-banner-icon" aria-hidden="true">
            lock_open
          </span>
          <h1>Lectura pública abierta</h1>
        </div>
        <p className="guest-banner-text">
          Puedes ver todas las publicaciones y fotografías sin iniciar sesión. Para escribir un nuevo post o subir una imagen, inicia sesión o crea tu cuenta.
        </p>
      </div>

      <button
        type="button"
        className="btn btn-accent"
        style={{ flexShrink: 0 }}
        onClick={() => onOpenAuth('login')}
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          edit_square
        </span>
        <span>Publicar</span>
      </button>
    </div>
  );
}
