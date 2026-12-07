import { useEffect } from 'react';
import { AuthCard } from './AuthCard';

export function AuthModal({
  isOpen,
  initialMode,
  isSubmitting,
  onLogin,
  onRegister,
  onClose,
  onOpenDedicatedPage
}) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Autenticación de usuario"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '448px' }}>
        <AuthCard
          initialMode={initialMode}
          isModal
          isSubmitting={isSubmitting}
          onLogin={onLogin}
          onRegister={onRegister}
          onClose={onClose}
          onOpenDedicatedPage={onOpenDedicatedPage}
        />
      </div>
    </div>
  );
}
