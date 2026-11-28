import { createPortal } from 'react-dom';
import '../../styles/confirmModal.css';

export default function ConfirmModal({
    open, message, confirmText = 'Aceptar', cancelText = 'Cancelar',
    loading = false, onConfirm, onCancel,
}) {
    if (!open) return null;

    return createPortal(
        <div className="confirm-overlay" onClick={onCancel}>
            <div
                className="confirm-box"
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
            >
                <p className="confirm-box__message">{message}</p>
                <div className="confirm-box__actions">
                    <button type="button" className="confirm-box__btn" onClick={onCancel} disabled={loading}>
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        className="confirm-box__btn confirm-box__btn--danger"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? '...' : confirmText}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}