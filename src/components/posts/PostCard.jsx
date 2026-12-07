import { formatRelativeTime } from '../../utils/dateFormatter';
import { Avatar } from '../common/Avatar';

function resolveTagToneClass(category = '') {
  if (category === 'Firebase Auth' || category === 'Proyecto Final') {
    return 'tag-accent';
  }
  if (category === 'UI / Diseño') {
    return 'tag-warm';
  }
  return '';
}

export function PostCard({ post, currentUserUid, actorKey, onToggleLike, onOpenImage }) {
  const fullName = `${post.authorNombre} ${post.authorApellido}`.trim();
  const timeLabel = formatRelativeTime(post.createdAt || post.createdAtMs);
  const isOwnPost = Boolean(currentUserUid && post.authorUid === currentUserUid);
  const isLiked = post.likedBy.includes(actorKey);
  const tagTone = resolveTagToneClass(post.category);

  return (
    <article className={`post-card ${isOwnPost ? 'is-own-post' : ''}`}>
      <header className="post-card-header">
        <div className="post-author-row">
          <Avatar
            nombre={post.authorNombre}
            apellido={post.authorApellido}
            seed={post.authorUsername}
            size="md"
          />
          <div className="composer-author-meta">
            <span className="author-name">{fullName}</span>
            <span className="author-handle">
              @{post.authorUsername} · {timeLabel}
            </span>
          </div>
        </div>

        <span className={`post-tag ${tagTone}`}>{post.category || 'General'}</span>
      </header>

      {post.content ? <p className="post-body-text">{post.content}</p> : null}

      {post.imageUrl ? (
        <figure
          className="post-media-figure"
          onClick={() =>
            onOpenImage({
              src: post.imageUrl,
              alt: `Fotografía compartida por ${fullName}`,
              caption: `${fullName} (@${post.authorUsername}) — ${post.content || 'Fotografía en el muro'}`
            })
          }
        >
          <img
            src={post.imageUrl}
            alt={`Fotografía publicada por ${fullName}`}
            className="post-media-img"
            loading="lazy"
          />
          <span className="post-media-zoom-badge">
            <span className="material-symbols-outlined" aria-hidden="true">
              zoom_in
            </span>
            <span>Ampliar</span>
          </span>
        </figure>
      ) : null}

      <footer className="post-card-footer">
        <div className="post-footer-meta">
          <button
            type="button"
            className={`like-button ${isLiked ? 'is-liked' : ''}`}
            aria-pressed={isLiked}
            aria-label={`Me gusta (${post.likesCount})`}
            onClick={() => onToggleLike(post)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              favorite
            </span>
            <span className="like-count">{Math.max(0, post.likesCount)}</span>
          </button>

          <span className="public-indicator">
            <span className="material-symbols-outlined" aria-hidden="true">
              public
            </span>
            <span>Público</span>
          </span>
        </div>
      </footer>
    </article>
  );
}
