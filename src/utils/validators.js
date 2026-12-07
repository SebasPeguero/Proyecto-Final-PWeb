const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,24}$/;
const INTERNAL_AUTH_DOMAIN = 'muro-itla.app';

export function normalizeUsername(rawValue = '') {
  return String(rawValue).trim().replace(/^@+/, '').toLowerCase();
}

export function usernameToInternalEmail(username) {
  return `${normalizeUsername(username)}@${INTERNAL_AUTH_DOMAIN}`;
}

export function extractUsernameFromEmail(email = '') {
  return String(email).split('@')[0] || 'usuario';
}

export function getInitials(nombre = '', apellido = '') {
  const first = String(nombre).trim().charAt(0);
  const last = String(apellido).trim().charAt(0);
  const combined = `${first}${last}`.toUpperCase();
  return combined || 'MI';
}

export function getAvatarTone(seed = '') {
  const tones = ['tone-primary', 'tone-secondary', 'tone-tertiary', 'tone-container'];
  const text = String(seed);
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return tones[hash % tones.length];
}

export function validateRegistration({ nombre, apellido, usuario, clave }) {
  const cleanNombre = String(nombre || '').trim();
  const cleanApellido = String(apellido || '').trim();
  const cleanUsuario = normalizeUsername(usuario);
  const cleanClave = String(clave || '');

  if (cleanNombre.length < 2) {
    return 'Ingresa tu nombre (mínimo 2 caracteres).';
  }
  if (cleanApellido.length < 2) {
    return 'Ingresa tu apellido (mínimo 2 caracteres).';
  }
  if (!USERNAME_REGEX.test(cleanUsuario)) {
    return 'El usuario debe tener entre 3 y 24 caracteres (letras, números, punto, guion o guion bajo).';
  }
  if (cleanClave.length < 6) {
    return 'La clave debe tener al menos 6 caracteres.';
  }
  return null;
}

export function validateLogin({ usuario, clave }) {
  const cleanUsuario = normalizeUsername(usuario);
  const cleanClave = String(clave || '');

  if (!cleanUsuario) {
    return 'Ingresa tu nombre de usuario.';
  }
  if (!cleanClave) {
    return 'Ingresa tu clave.';
  }
  return null;
}

export function validatePostInput({ content, hasImage }) {
  const cleanContent = String(content || '').trim();
  if (!cleanContent && !hasImage) {
    return 'Escribe un mensaje o adjunta una foto para publicar.';
  }
  if (cleanContent.length > 1500) {
    return 'La publicación no puede superar los 1500 caracteres.';
  }
  return null;
}
