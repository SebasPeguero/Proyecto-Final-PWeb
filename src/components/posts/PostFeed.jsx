import { useMemo, useState } from 'react';
import { PostCard } from './PostCard';

export function PostFeed({
  posts,
  isLoading,
  error,
  currentUserUid,
  actorKey,
  onToggleLike,
  onOpenImage
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = useMemo(() => {
    const clean = searchQuery.trim().toLowerCase();
    if (!clean) {
      return posts;
    }
    return posts.filter((post) => {
      const author = `${post.authorNombre} ${post.authorApellido} ${post.authorUsername}`.toLowerCase();
      const body = String(post.content || '').toLowerCase();
      const cat = String(post.category || '').toLowerCase();
      return author.includes(clean) || body.includes(clean) || cat.includes(clean);
    });
  }, [posts, searchQuery]);

  const countLabel =
    filteredPosts.length === 1
      ? '1 publicación'
      : `${filteredPosts.length} publicaciones`;

  return (
    <div>
      <div className="feed-header">
        <div className="feed-header-top">
          <h2 className="feed-title">Publicaciones recientes</h2>
          <span className="feed-counter">{countLabel}</span>
        </div>

        {posts.length > 0 ? (
          <div className="feed-filter-row">
            <div className="feed-search-wrap">
              <span className="material-symbols-outlined feed-search-icon" aria-hidden="true">
                search
              </span>
              <input
                type="search"
                className="feed-search-input"
                placeholder="Filtrar por autor, usuario, tema o contenido..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="posts-list" style={{ marginTop: '16px' }}>
        {isLoading ? (
          <div className="feed-state-box">
            <span className="material-symbols-outlined" style={{ fontSize: '28px', color: 'var(--color-primary)' }}>
              sync
            </span>
            <p className="feed-state-title">Sincronizando muro en tiempo real...</p>
            <p className="feed-state-text">
              Conectando con Cloud Firestore para mostrar las publicaciones de la comunidad.
            </p>
          </div>
        ) : error ? (
          <div className="feed-state-box">
            <span className="material-symbols-outlined" style={{ fontSize: '28px', color: 'var(--color-error)' }}>
              cloud_off
            </span>
            <p className="feed-state-title">No se pudo conectar con el muro</p>
            <p className="feed-state-text">{error}</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="feed-state-box">
            <span className="material-symbols-outlined" style={{ fontSize: '28px', color: 'var(--color-secondary)' }}>
              forum
            </span>
            <p className="feed-state-title">
              {searchQuery.trim()
                ? 'Sin coincidencias para tu búsqueda'
                : 'Aún no hay publicaciones en el muro'}
            </p>
            <p className="feed-state-text">
              {searchQuery.trim()
                ? 'Prueba con otro término o limpia el buscador para ver todo el muro.'
                : 'Inicia sesión o crea tu cuenta para inaugurar el muro con texto o fotografías.'}
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserUid={currentUserUid}
              actorKey={actorKey}
              onToggleLike={onToggleLike}
              onOpenImage={onOpenImage}
            />
          ))
        )}
      </div>
    </div>
  );
}
