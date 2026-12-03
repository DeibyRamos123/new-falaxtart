import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import '../../styles/banModal.css';

export default function BanModal({ ban, onClose }) {
    useEffect(() => {
        const handleKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [onClose]);

    const reason = ban.permanent ? "You're banned permanently." : `You're banned for ${ban.label}.`;

    return createPortal(
        <div className="ban-overlay" onClick={onClose}>
            <div className="ban-box" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <h3 className="ban-box__title">Account banned</h3>
                <p>{reason} If you think this is an error, talk with a staff member via email and we will help you.</p>

                {!ban.permanent && ban.until && (
                    <p className="ban-box__until">Your ban ends on {new Date(ban.until).toLocaleString()}.</p>
                )}

                <button type="button" className="ban-box__btn" onClick={onClose}>Understood</button>
            </div>
        </div>,
        document.body
    );
}