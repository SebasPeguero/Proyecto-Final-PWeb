import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebaseConfig';
import {
  extractUsernameFromEmail,
  normalizeUsername,
  usernameToInternalEmail,
  validateLogin,
  validateRegistration
} from '../utils/validators';
import {
  localLoginUser,
  localLogoutUser,
  localRegisterUser,
  localSubscribeAuth
} from './localFallbackService';

function mapFirebaseAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Ese nombre de usuario ya está en uso. Prueba con otro.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Usuario o clave incorrectos. Verifica tus datos e inténtalo de nuevo.';
    case 'auth/weak-password':
      return 'La clave es muy débil. Debe tener al menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera un momento antes de volver a intentar.';
    case 'auth/network-request-failed':
      return 'Error de red al conectar con Firebase. Revisa tu conexión a Internet.';
    default:
      return error?.message || 'No se pudo completar la operación de autenticación.';
  }
}

async function fetchUserProfile(firebaseUser) {
  if (!firebaseUser) {
    return null;
  }

  try {
    const profileRef = doc(db, 'users', firebaseUser.uid);
    const snapshot = await getDoc(profileRef);

    if (snapshot.exists()) {
      const data = snapshot.data();
      return {
        uid: firebaseUser.uid,
        usuario: data.usuario || extractUsernameFromEmail(firebaseUser.email),
        nombre: data.nombre || 'Usuario',
        apellido: data.apellido || 'ITLA'
      };
    }
  } catch (err) {
    void err;
  }

  const parts = String(firebaseUser.displayName || '').trim().split(/\s+/).filter(Boolean);
  return {
    uid: firebaseUser.uid,
    usuario: extractUsernameFromEmail(firebaseUser.email),
    nombre: parts[0] || 'Usuario',
    apellido: parts.slice(1).join(' ') || 'ITLA'
  };
}

export async function registerUser({ nombre, apellido, usuario, clave }) {
  const validationError = validateRegistration({ nombre, apellido, usuario, clave });
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanNombre = nombre.trim();
  const cleanApellido = apellido.trim();
  const cleanUsuario = normalizeUsername(usuario);

  if (!isFirebaseConfigured) {
    return localRegisterUser({
      nombre: cleanNombre,
      apellido: cleanApellido,
      usuario: cleanUsuario,
      clave
    });
  }

  const internalEmail = usernameToInternalEmail(cleanUsuario);
  const usernameRef = doc(db, 'usernames', cleanUsuario);
  const existingUsername = await getDoc(usernameRef);
  if (existingUsername.exists()) {
    throw new Error('Ese nombre de usuario ya está registrado. Elige otro distinto.');
  }

  try {
    const credential = await createUserWithEmailAndPassword(auth, internalEmail, clave);
    await updateProfile(credential.user, {
      displayName: `${cleanNombre} ${cleanApellido}`
    });

    const profileData = {
      uid: credential.user.uid,
      usuario: cleanUsuario,
      nombre: cleanNombre,
      apellido: cleanApellido,
      createdAt: serverTimestamp()
    };

    await setDoc(doc(db, 'users', credential.user.uid), profileData);
    await setDoc(usernameRef, {
      uid: credential.user.uid,
      usuario: cleanUsuario,
      createdAt: serverTimestamp()
    });

    return {
      uid: credential.user.uid,
      usuario: cleanUsuario,
      nombre: cleanNombre,
      apellido: cleanApellido
    };
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error));
  }
}

export async function loginUser({ usuario, clave }) {
  const validationError = validateLogin({ usuario, clave });
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanUsuario = normalizeUsername(usuario);

  if (!isFirebaseConfigured) {
    return localLoginUser({ usuario: cleanUsuario, clave });
  }

  const internalEmail = usernameToInternalEmail(cleanUsuario);

  try {
    const credential = await signInWithEmailAndPassword(auth, internalEmail, clave);
    return await fetchUserProfile(credential.user);
  } catch (error) {
    throw new Error(mapFirebaseAuthError(error));
  }
}

export async function logoutUser() {
  if (!isFirebaseConfigured) {
    localLogoutUser();
    return;
  }
  await signOut(auth);
}

export function subscribeToAuthChanges(onChange) {
  if (!isFirebaseConfigured) {
    return localSubscribeAuth(onChange);
  }

  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onChange(null);
      return;
    }
    const profile = await fetchUserProfile(firebaseUser);
    onChange(profile);
  });
}
