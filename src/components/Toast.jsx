import { createPortal } from 'react-dom';

function Toast({ toasts }) {
  return createPortal(
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.exiting ? 'toast-exit' : ''} ${toast.type === 'warning' ? 'toast-warning' : 'toast-success'}`}
          role="status"
        >
          <span className="toast-icon">{toast.type === 'warning' ? '⚠️' : '✅'}</span>
          {toast.message}
        </div>
      ))}
    </div>,
    document.body
  );
}

export default Toast;
