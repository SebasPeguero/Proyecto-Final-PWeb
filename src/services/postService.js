import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebaseConfig';
import { validatePostInput } from '../utils/validators';
import {
  localCreatePost,
  localSubscribePosts,
  localToggleLike
} from './localFallbackService';

const POSTS_COLLECTION = 'posts';

export function subscribeToPosts(onPostsReceived, onError) {
  if (!isFirebaseConfigured) {
    return localSubscribePosts(onPostsReceived);
  }

  const postsQuery = query(
    collection(db, POSTS_COLLECTION),
    orderBy('createdAtMs', 'desc')
  );

  return onSnapshot(
    postsQuery,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          authorUid: data.authorUid || '',
          authorUsername: data.authorUsername || 'usuario',
          authorNombre: data.authorNombre || 'Usuario',
          authorApellido: data.authorApellido || '',
          content: data.content || '',
          category: data.category || 'General',
          imageUrl: data.imageUrl || null,
          imageWidth: data.imageWidth || null,
          imageHeight: data.imageHeight || null,
          likesCount: typeof data.likesCount === 'number' ? data.likesCount : 0,
          likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
          createdAt: data.createdAt || null,
          createdAtMs: data.createdAtMs || Date.now()
        };
      });
      onPostsReceived(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

export async function createPost({ user, content, category, image }) {
  if (!user || !user.uid) {
    throw new Error('Debes iniciar sesión para publicar nuevos posts.');
  }

  const validationError = validatePostInput({
    content,
    hasImage: Boolean(image?.dataUrl)
  });

  if (validationError) {
    throw new Error(validationError);
  }

  if (!isFirebaseConfigured) {
    return localCreatePost({ user, content, category, image });
  }

  const payload = {
    authorUid: user.uid,
    authorUsername: user.usuario,
    authorNombre: user.nombre,
    authorApellido: user.apellido,
    content: String(content || '').trim(),
    category: category || 'General',
    imageUrl: image?.dataUrl || null,
    imageWidth: image?.width || null,
    imageHeight: image?.height || null,
    likesCount: 0,
    likedBy: [],
    createdAt: serverTimestamp(),
    createdAtMs: Date.now()
  };

  const docRef = await addDoc(collection(db, POSTS_COLLECTION), payload);
  return docRef.id;
}

export async function togglePostLike({ postId, actorKey, isLiked }) {
  if (!postId || !actorKey) {
    return;
  }

  if (!isFirebaseConfigured) {
    localToggleLike({ postId, actorKey, isLiked });
    return;
  }

  const postRef = doc(db, POSTS_COLLECTION, postId);
  if (isLiked) {
    await updateDoc(postRef, {
      likedBy: arrayRemove(actorKey),
      likesCount: increment(-1)
    });
  } else {
    await updateDoc(postRef, {
      likedBy: arrayUnion(actorKey),
      likesCount: increment(1)
    });
  }
}
