import { Avatar } from '../common/Avatar';

export function Navbar({ user, onOpenAuth, onOpenDedicatedAuth, onLogout }) {
  return (
    <header className="top-navbar">
      <div className="container-shell top-navbar-inner">
        <div className="brand-group">
          <div className="brand-mark">
            <span className="material-symbols-outlined" aria-hidden="true">
              forum
            </span>
          </div>
          <div className="brand-copy">
            <span className="brand-title">Muro Interactivo</span>
            <span className="brand-subtitle">Comunidad ITLA</span>
          </div>
        </div>

        {!user ? (
          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => onOpenAuth('login')}
            >
              <span>Iniciar sesión</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={() => onOpenAuth('register')}
            >
              <span>Crear cuenta</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              title="Abrir página dedicada de acceso"
              onClick={() => onOpenDedicatedAuth('login')}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                open_in_new
              </span>
              <span>Acceso</span>
            </button>
          </div>
        ) : (
          <div className="nav-actions">
            <div className="nav-user-pill">
              <Avatar
                nombre={user.nombre}
                apellido={user.apellido}
                seed={user.usuario}
                size="xs"
                forceTone="tone-secondary"
              />
              <span className="nav-username">@{user.usuario}</span>
            </div>

            <button type="button" className="btn btn-ghost" onClick={onLogout}>
              <span className="material-symbols-outlined" aria-hidden="true">
                logout
              </span>
              <span>Salir</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
