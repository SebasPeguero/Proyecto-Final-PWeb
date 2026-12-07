import { AuthCard } from './AuthCard';

export function AuthView({
  initialMode,
  isSubmitting,
  onLogin,
  onRegister,
  onBackToWall
}) {
  return (
    <div className="dedicated-auth-page">
      <header className="container-shell dedicated-auth-header">
        <button type="button" className="back-wall-btn" onClick={onBackToWall}>
          <span className="material-symbols-outlined" aria-hidden="true">
            arrow_back
          </span>
          <span>Volver al muro público</span>
        </button>

        <div className="brand-group">
          <div className="brand-mark">
            <span className="material-symbols-outlined" aria-hidden="true">
              forum
            </span>
          </div>
          <span className="brand-title">Muro Interactivo</span>
        </div>
      </header>

      <main className="dedicated-auth-main">
        <AuthCard
          initialMode={initialMode}
          isModal={false}
          isSubmitting={isSubmitting}
          onLogin={onLogin}
          onRegister={onRegister}
          onBackToWall={onBackToWall}
        />
      </main>

      <footer className="site-footer">
        <div className="container-shell" style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
          Muro Interactivo · React (ES6) + Firebase
        </div>
      </footer>
    </div>
  );
}
