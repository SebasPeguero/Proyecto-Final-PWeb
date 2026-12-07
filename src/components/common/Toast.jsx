export function Toast({ toast }) {
  if (!toast?.visible) {
    return null;
  }

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`toast-banner ${isError ? 'is-error' : 'is-success'}`}
    >
      <span className="material-symbols-outlined" aria-hidden="true">
        {isError ? 'error' : 'check_circle'}
      </span>
      <span>{toast.message}</span>
    </div>
  );
}
