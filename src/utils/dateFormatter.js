export function formatRelativeTime(timestampValue) {
  if (!timestampValue) {
    return 'Ahora';
  }

  let targetMs = 0;
  if (typeof timestampValue === 'number') {
    targetMs = timestampValue;
  } else if (typeof timestampValue?.toMillis === 'function') {
    targetMs = timestampValue.toMillis();
  } else if (timestampValue instanceof Date) {
    targetMs = timestampValue.getTime();
  } else {
    targetMs = new Date(timestampValue).getTime();
  }

  if (!Number.isFinite(targetMs) || targetMs <= 0) {
    return 'Ahora';
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - targetMs) / 1000));

  if (diffSeconds < 45) {
    return 'Ahora';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `Hace ${diffMinutes} min`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `Hace ${diffHours} h`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `Hace ${diffDays} d`;
  }

  return new Intl.DateTimeFormat('es-DO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(targetMs));
}
