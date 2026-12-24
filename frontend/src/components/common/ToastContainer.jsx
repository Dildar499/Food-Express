import { useToast } from '../../context/ToastContext'

export default function ToastContainer() {
  const { toasts, removeToast } = useToast()

  return (
    <div className="app-toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className={`app-toast ${toast.type}`} role="status">
          <div className="d-flex align-items-start justify-content-between gap-3">
            <div>
              <div className="app-toast-title">{toast.title}</div>
              <p className="app-toast-message">{toast.message}</p>
            </div>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Close"
              onClick={() => removeToast(toast.id)}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
