import { useCallback, useRef, useState } from 'react';
import { AuthModal } from './components/auth/AuthModal';
import { AuthView } from './components/auth/AuthView';
import { ImageLightbox } from './components/common/ImageLightbox';
import { Toast } from './components/common/Toast';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { GuestBanner } from './components/posts/GuestBanner';
import { PostComposer } from './components/posts/PostComposer';
import { PostFeed } from './components/posts/PostFeed';
import { useAuth } from './hooks/useAuth';
import { usePosts } from './hooks/usePosts';

export default function App() {
  const { user, authSubmitting, login, register, logout } = useAuth();
  const {
    posts,
    postsLoading,
    postsError,
    isPublishing,
    actorKey,
    publishPost,
    toggleLike
  } = usePosts(user);

  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialVista = initialParams?.get('vista');

  const [activeView, setActiveView] = useState(
    initialVista === 'acceso' || initialVista === 'registro' ? 'auth' : 'wall'
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState(initialVista === 'registro' ? 'register' : 'login');
  const [lightboxMedia, setLightboxMedia] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ visible: true, message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast({ visible: false, message: '', type: 'success' });
    }, 3600);
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }, []);

  const openDedicatedAuth = useCallback((mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(false);
    setActiveView('auth');
  }, []);

  const handleLoginSuccess = useCallback(
    async (credentials) => {
      const profile = await login(credentials);
      setAuthModalOpen(false);
      setActiveView('wall');
      showToast(`Bienvenido de nuevo, @${profile.usuario}.`, 'success');
      return profile;
    },
    [login, showToast]
  );

  const handleRegisterSuccess = useCallback(
    async (registrationData) => {
      const profile = await register(registrationData);
      setAuthModalOpen(false);
      setActiveView('wall');
      showToast(`Cuenta @${profile.usuario} creada correctamente.`, 'success');
      return profile;
    },
    [register, showToast]
  );

  const handleLogout = useCallback(async () => {
    await logout();
    showToast('Has cerrado sesión. El muro sigue abierto en modo lectura.', 'success');
  }, [logout, showToast]);

  const handleToggleLike = useCallback(
    async (post) => {
      try {
        await toggleLike(post);
      } catch {
        showToast('No se pudo actualizar la reacción en este momento.', 'error');
      }
    },
    [toggleLike, showToast]
  );

  if (activeView === 'auth') {
    return (
      <>
        <AuthView
          initialMode={authMode}
          isSubmitting={authSubmitting}
          onLogin={handleLoginSuccess}
          onRegister={handleRegisterSuccess}
          onBackToWall={() => setActiveView('wall')}
        />
        <Toast toast={toast} />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        onOpenAuth={openAuthModal}
        onOpenDedicatedAuth={openDedicatedAuth}
        onLogout={handleLogout}
      />

      <main className="container-shell wall-main">
        <div className="wall-grid">
          <section className="feed-column" aria-label="Muro de publicaciones">
            {!user ? (
              <GuestBanner onOpenAuth={openAuthModal} />
            ) : (
              <PostComposer
                user={user}
                isPublishing={isPublishing}
                onPublish={publishPost}
                onNotify={showToast}
              />
            )}

            <PostFeed
              posts={posts}
              isLoading={postsLoading}
              error={postsError}
              currentUserUid={user?.uid || ''}
              actorKey={actorKey}
              onToggleLike={handleToggleLike}
              onOpenImage={setLightboxMedia}
            />
          </section>

          <Sidebar
            user={user}
            totalPosts={posts.length}
            onOpenAuth={openAuthModal}
          />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container-shell site-footer-inner">
          <span>Proyecto Final Programación Web · ITLA · Sebastian Peguero (20251172)</span>
          <span>React (ES6) + Firebase Auth &amp; Firestore</span>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        isSubmitting={authSubmitting}
        onLogin={handleLoginSuccess}
        onRegister={handleRegisterSuccess}
        onClose={() => setAuthModalOpen(false)}
        onOpenDedicatedPage={openDedicatedAuth}
      />

      <ImageLightbox
        media={lightboxMedia}
        onClose={() => setLightboxMedia(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}
