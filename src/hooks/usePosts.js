import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPost, subscribeToPosts, togglePostLike } from '../services/postService';

const VISITOR_STORAGE_KEY = 'muro_itla_visitor_id';

function getOrCreateVisitorKey() {
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) {
      return existing;
    }
    const generated = `guest_${Math.random().toString(36).slice(2, 11)}`;
    localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return 'guest_session';
  }
}

export function usePosts(user) {
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const actorKey = useMemo(() => {
    if (user?.uid) {
      return `user_${user.uid}`;
    }
    return getOrCreateVisitorKey();
  }, [user]);

  useEffect(() => {
    setPostsLoading(true);
    const unsubscribe = subscribeToPosts(
      (items) => {
        setPosts(items);
        setPostsError(null);
        setPostsLoading(false);
      },
      () => {
        setPostsError('No se pudieron cargar las publicaciones desde Firebase.');
        setPostsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const publishPost = useCallback(
    async ({ content, category, image }) => {
      setIsPublishing(true);
      try {
        return await createPost({ user, content, category, image });
      } finally {
        setIsPublishing(false);
      }
    },
    [user]
  );

  const handleToggleLike = useCallback(
    async (post) => {
      const alreadyLiked = post.likedBy.includes(actorKey);
      await togglePostLike({
        postId: post.id,
        actorKey,
        isLiked: alreadyLiked
      });
    },
    [actorKey]
  );

  return {
    posts,
    postsLoading,
    postsError,
    isPublishing,
    actorKey,
    publishPost,
    toggleLike: handleToggleLike
  };
}
