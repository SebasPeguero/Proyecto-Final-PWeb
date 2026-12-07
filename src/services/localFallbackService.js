const USERS_KEY = 'muro_itla_local_users';
const SESSION_KEY = 'muro_itla_local_session';
const POSTS_KEY = 'muro_itla_local_posts';

const authListeners = new Set();
const postListeners = new Set();

const INITIAL_POSTS = [
  {
    id: 'seed_post_1',
    authorUid: 'seed_uid_1',
    authorUsername: 'speguero',
    authorNombre: 'Sebastian',
    authorApellido: 'Peguero',
    content: 'Presentando el Muro Interactivo para el Proyecto Final de Programación Web en ITLA. Incluye lectura pública abierta, registro e inicio de sesión con usuario y clave, y soporte de fotografías optimizadas.',
    category: 'Proyecto Final',
    imageUrl: null,
    imageWidth: null,
    imageHeight: null,
    likesCount: 12,
    likedBy: [],
    createdAt: null,
    createdAtMs: Date.now() - 1000 * 60 * 12
  },
  {
    id: 'seed_post_2',
    authorUid: 'seed_uid_2',
    authorUsername: 'mgomez_dev',
    authorNombre: 'Mateo',
    authorApellido: 'Gómez',
    content: 'Las variables de entorno VITE_FIREBASE_* mantienen las credenciales desacopladas del código fuente siguiendo buenas prácticas de seguridad.',
    category: 'Firebase Auth',
    imageUrl: null,
    imageWidth: null,
    imageHeight: null,
    likesCount: 8,
    likedBy: [],
    createdAt: null,
    createdAtMs: Date.now() - 1000 * 60 * 35
  },
  {
    id: 'seed_post_3',
    authorUid: 'seed_uid_3',
    authorUsername: 'laurarod',
    authorNombre: 'Laura',
    authorApellido: 'Rodríguez',
    content: 'La lectura pública permite explorar todas las publicaciones de la comunidad sin requerir autenticación previa.',
    category: 'React + ES6',
    imageUrl: null,
    imageWidth: null,
    imageHeight: null,
    likesCount: 5,
    likedBy: [],
    createdAt: null,
    createdAtMs: Date.now() - 1000 * 60 * 75
  }
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeedPosts() {
  const existing = readJson(POSTS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  writeJson(POSTS_KEY, INITIAL_POSTS);
  return INITIAL_POSTS;
}

function notifyAuthListeners() {
  const session = readJson(SESSION_KEY, null);
  authListeners.forEach((fn) => fn(session));
}

function notifyPostListeners() {
  const list = [...ensureSeedPosts()].sort((a, b) => b.createdAtMs - a.createdAtMs);
  postListeners.forEach((fn) => fn(list));
}

export function localRegisterUser({ nombre, apellido, usuario, clave }) {
  const users = readJson(USERS_KEY, []);
  if (users.some((u) => u.usuario === usuario)) {
    throw new Error('Ese nombre de usuario ya está registrado. Elige otro distinto.');
  }

  const record = {
    uid: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    usuario,
    nombre,
    apellido,
    claveHash: btoa(encodeURIComponent(clave))
  };

  users.push(record);
  writeJson(USERS_KEY, users);

  const sessionProfile = {
    uid: record.uid,
    usuario: record.usuario,
    nombre: record.nombre,
    apellido: record.apellido
  };

  writeJson(SESSION_KEY, sessionProfile);
  notifyAuthListeners();
  return sessionProfile;
}

export function localLoginUser({ usuario, clave }) {
  const users = readJson(USERS_KEY, []);
  const encoded = btoa(encodeURIComponent(clave));
  const found = users.find((u) => u.usuario === usuario && u.claveHash === encoded);

  if (!found) {
    throw new Error('Usuario o clave incorrectos. Verifica tus datos e inténtalo de nuevo.');
  }

  const sessionProfile = {
    uid: found.uid,
    usuario: found.usuario,
    nombre: found.nombre,
    apellido: found.apellido
  };

  writeJson(SESSION_KEY, sessionProfile);
  notifyAuthListeners();
  return sessionProfile;
}

export function localLogoutUser() {
  localStorage.removeItem(SESSION_KEY);
  notifyAuthListeners();
}

export function localSubscribeAuth(onChange) {
  authListeners.add(onChange);
  onChange(readJson(SESSION_KEY, null));
  return () => authListeners.delete(onChange);
}

export function localSubscribePosts(onPostsReceived) {
  postListeners.add(onPostsReceived);
  const sorted = [...ensureSeedPosts()].sort((a, b) => b.createdAtMs - a.createdAtMs);
  onPostsReceived(sorted);
  return () => postListeners.delete(onPostsReceived);
}

export function localCreatePost({ user, content, category, image }) {
  const posts = ensureSeedPosts();
  const newPost = {
    id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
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
    createdAt: null,
    createdAtMs: Date.now()
  };

  writeJson(POSTS_KEY, [newPost, ...posts]);
  notifyPostListeners();
  return newPost.id;
}

export function localToggleLike({ postId, actorKey, isLiked }) {
  const posts = ensureSeedPosts().map((post) => {
    if (post.id !== postId) {
      return post;
    }
    const currentLikedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
    const nextLikedBy = isLiked
      ? currentLikedBy.filter((k) => k !== actorKey)
      : [...currentLikedBy, actorKey];
    return {
      ...post,
      likedBy: nextLikedBy,
      likesCount: Math.max(0, (post.likesCount || 0) + (isLiked ? -1 : 1))
    };
  });

  writeJson(POSTS_KEY, posts);
  notifyPostListeners();
}
