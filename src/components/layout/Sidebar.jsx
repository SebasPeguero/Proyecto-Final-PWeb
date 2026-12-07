import { Avatar } from '../common/Avatar';

export function Sidebar({ user, totalPosts, onOpenAuth }) {
  return (
    <aside className="sidebar-column" aria-label="Información de cuenta y comunidad">
      {!user ? (
        <div className="sidebar-access-card">
          <div>
            <span className="sidebar-kicker">Acceso de usuario</span>
            <h3 className="sidebar-access-title">Únete a la conversación</h3>
            <p className="sidebar-access-desc">
              Inicia sesión o registra tu cuenta con usuario, clave, nombre y apellido para publicar textos y fotos en el muro.
            </p>
          </div>

          <div className="sidebar-stack">
            <button
              type="button"
              className="btn btn-accent btn-full"
              onClick={() => onOpenAuth('login')}
            >
              <span>Iniciar sesión</span>
            </button>
            <button
              type="button"
              className="btn btn-outline-inverse btn-full"
              onClick={() => onOpenAuth('register')}
            >
              <span>Crear una cuenta</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="sidebar-profile-card">
          <div className="sidebar-profile-row">
            <Avatar
              nombre={user.nombre}
              apellido={user.apellido}
              seed={user.usuario}
              size="lg"
              forceTone="tone-secondary"
            />
            <div className="composer-author-meta">
              <span className="author-name">
                {user.nombre} {user.apellido}
              </span>
              <span className="author-handle">@{user.usuario}</span>
            </div>
          </div>

          <p className="feed-state-text" style={{ textAlign: 'left' }}>
            Cuenta verificada en Firebase. Puedes publicar nuevos posts e imágenes en tiempo real en el muro comunitario.
          </p>
        </div>
      )}

      <div className="sidebar-info-card">
        <h3 className="sidebar-info-title">Cómo funciona el muro</h3>
        <ul className="sidebar-rules-list">
          <li className="sidebar-rule-item">
            <span className="material-symbols-outlined rule-icon-primary" aria-hidden="true">
              visibility
            </span>
            <span>Todos los visitantes pueden leer las publicaciones sin iniciar sesión ({totalPosts} activas).</span>
          </li>
          <li className="sidebar-rule-item">
            <span className="material-symbols-outlined rule-icon-secondary" aria-hidden="true">
              person_add
            </span>
            <span>Registro directo guardando usuario, clave, nombre y apellido.</span>
          </li>
          <li className="sidebar-rule-item">
            <span className="material-symbols-outlined rule-icon-primary" aria-hidden="true">
              add_photo_alternate
            </span>
            <span>Soporte integrado para adjuntar y optimizar fotografías en cada publicación.</span>
          </li>
          <li className="sidebar-rule-item">
            <span className="material-symbols-outlined rule-icon-secondary" aria-hidden="true">
              post_add
            </span>
            <span>Solo los usuarios autenticados pueden publicar nuevos posts.</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
