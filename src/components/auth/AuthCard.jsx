import { useEffect, useState } from 'react';

export function AuthCard({
  initialMode = 'login',
  isModal = false,
  isSubmitting = false,
  onLogin,
  onRegister,
  onClose,
  onOpenDedicatedPage,
  onBackToWall
}) {
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [loginUsuario, setLoginUsuario] = useState('');
  const [loginClave, setLoginClave] = useState('');

  const [regNombre, setRegNombre] = useState('');
  const [regApellido, setRegApellido] = useState('');
  const [regUsuario, setRegUsuario] = useState('');
  const [regClave, setRegClave] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMessage('');
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    try {
      await onLogin({
        usuario: loginUsuario,
        clave: loginClave
      });
    } catch (err) {
      setErrorMessage(err.message || 'No se pudo iniciar sesión.');
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    try {
      await onRegister({
        nombre: regNombre,
        apellido: regApellido,
        usuario: regUsuario,
        clave: regClave
      });
    } catch (err) {
      setErrorMessage(err.message || 'No se pudo crear la cuenta.');
    }
  };

  const isRegister = mode === 'register';

  return (
    <section aria-labelledby="auth-card-heading" className="auth-surface-card">
      <header className="auth-header-row">
        <div>
          <span className="auth-kicker">Comunidad ITLA</span>
          <h2 id="auth-card-heading" className="auth-heading">
            {isRegister ? 'Crea tu cuenta' : 'Inicia sesión en tu cuenta'}
          </h2>
          <p className="auth-subtitle">
            {isRegister
              ? 'Completa tu nombre, apellido, usuario y clave para unirte al muro.'
              : 'Ingresa con tu usuario y clave para publicar nuevos posts en el muro.'}
          </p>
        </div>

        {isModal && onClose ? (
          <button
            type="button"
            className="icon-close-btn"
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        ) : null}
      </header>

      <div className="auth-tabs" role="tablist" aria-label="Tipo de acceso">
        <button
          type="button"
          role="tab"
          aria-selected={!isRegister}
          className={`auth-tab-btn ${!isRegister ? 'is-active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isRegister}
          className={`auth-tab-btn ${isRegister ? 'is-active' : ''}`}
          onClick={() => switchMode('register')}
        >
          Crear cuenta
        </button>
      </div>

      {errorMessage ? (
        <div className="inline-alert is-error" role="alert">
          <span className="material-symbols-outlined" aria-hidden="true">
            error
          </span>
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {!isRegister ? (
        <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="login-usuario" className="field-label">
              Usuario
            </label>
            <input
              id="login-usuario"
              type="text"
              className="field-input"
              placeholder="Ej. speguero"
              autoComplete="username"
              value={loginUsuario}
              onChange={(e) => setLoginUsuario(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="login-clave" className="field-label">
              Clave
            </label>
            <div className="field-input-wrap">
              <input
                id="login-clave"
                type={showPassword ? 'text' : 'password'}
                className="field-input has-trailing-btn"
                placeholder="Ingresa tu clave"
                autoComplete="current-password"
                value={loginClave}
                onChange={(e) => setLoginClave(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-pass-btn"
                aria-label={showPassword ? 'Ocultar clave' : 'Mostrar clave'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isSubmitting}>
            <span>{isSubmitting ? 'Verificando acceso...' : 'Entrar al muro'}</span>
          </button>
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleRegisterSubmit} noValidate>
          <div className="form-row-two">
            <div className="field-group">
              <label htmlFor="reg-nombre" className="field-label">
                Nombre
              </label>
              <input
                id="reg-nombre"
                type="text"
                className="field-input"
                placeholder="Ej. Sebastian"
                autoComplete="given-name"
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="reg-apellido" className="field-label">
                Apellido
              </label>
              <input
                id="reg-apellido"
                type="text"
                className="field-input"
                placeholder="Ej. Peguero"
                autoComplete="family-name"
                value={regApellido}
                onChange={(e) => setRegApellido(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="reg-usuario" className="field-label">
              Usuario
            </label>
            <input
              id="reg-usuario"
              type="text"
              className="field-input"
              placeholder="Ej. speguero"
              autoComplete="username"
              value={regUsuario}
              onChange={(e) => setRegUsuario(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="reg-clave" className="field-label">
              Clave
            </label>
            <div className="field-input-wrap">
              <input
                id="reg-clave"
                type={showPassword ? 'text' : 'password'}
                className="field-input has-trailing-btn"
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
                value={regClave}
                onChange={(e) => setRegClave(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-pass-btn"
                aria-label={showPassword ? 'Ocultar clave' : 'Mostrar clave'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-accent btn-full" disabled={isSubmitting}>
            <span>{isSubmitting ? 'Creando cuenta...' : 'Crear cuenta y entrar'}</span>
          </button>
        </form>
      )}

      <footer className="auth-card-footer">
        {isModal && onOpenDedicatedPage ? (
          <>
            <span className="auth-footer-hint">¿Prefieres vista completa?</span>
            <button
              type="button"
              className="auth-footer-link"
              onClick={() => onOpenDedicatedPage(mode)}
            >
              Abrir página de acceso
            </button>
          </>
        ) : (
          <>
            <span className="auth-footer-hint">¿Solo quieres leer?</span>
            <button type="button" className="auth-footer-link" onClick={onBackToWall}>
              Explorar muro sin cuenta
            </button>
          </>
        )}
      </footer>
    </section>
  );
}
