import { getAvatarTone, getInitials } from '../../utils/validators';

export function Avatar({ nombre, apellido, seed, size = 'md', forceTone = '' }) {
  const initials = getInitials(nombre, apellido);
  const toneClass = forceTone || getAvatarTone(seed || `${nombre}${apellido}`);

  return (
    <span className={`avatar-circle avatar-${size} ${toneClass}`} aria-hidden="true">
      {initials}
    </span>
  );
}
