import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { reportUser } from '../services/safety.api';
import '../styles/safety.css';

const MIN = 10;
const MAX = 500;

export default function ReportModal({ userId, username, onClose, onDone }) {
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const handleKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [onClose]);

    const valid = reason.trim().length >= MIN;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!valid) return;
        try {
            setSending(true);
            setError('');
            await reportUser(userId, reason.trim());
            onDone('Report sent. Thank you!');
        } catch (err) {
            const data = err.response?.data;
            if (err.response?.status === 409) return onDone(data.message, 'error');
            setError(data?.reason?.[0] || data?.message || 'Could not send the report');
        } finally {
            setSending(false);
        }
    };

    return createPortal(
        <div className="safety-overlay" onClick={onClose}>
            <form className="safety-modal" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                <h3>Report @{username}</h3>
                <p className="safety-hint">Tell us what happened. Staff will review your report.</p>

                <textarea
                    className="safety-textarea"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    maxLength={MAX}
                    rows={5}
                    placeholder="Write your reason..."
                    autoFocus
                />
                <div className="safety-count">{reason.trim().length}/{MAX} (minimum {MIN})</div>
                {error && <p className="safety-error">{error}</p>}

                <div className="safety-actions">
                    <button type="button" className="safety-btn" onClick={onClose} disabled={sending}>Cancel</button>
                    <button className="safety-btn safety-btn--danger" disabled={!valid || sending}>
                        {sending ? 'Sending...' : 'Send report'}
                    </button>
                </div>
            </form>
        </div>,
        document.body
    );
}