import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { getUserReports, reviewUserReports } from '../services/moderation.api';

export default function ReportsModal({ target, onClose, onReviewed, showToast }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        getUserReports(target.id)
            .then(({ data }) => setReports(data))
            .catch(() => showToast('Could not load the reports', 'error'))
            .finally(() => setLoading(false));
    }, [target.id]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        const handleKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [onClose]);

    const markReviewed = async () => {
        try {
            setBusy(true);
            await reviewUserReports(target.id);
            setReports((prev) => prev.map((r) => ({ ...r, status: 'reviewed' })));
            onReviewed(target.id);
            showToast('Reports marked as reviewed');
        } catch {
            showToast('The action failed', 'error');
        } finally {
            setBusy(false);
        }
    };

    const pending = reports.filter((r) => r.status === 'pending').length;

    return createPortal(
        <div className="cp-overlay" onClick={onClose}>
            <div className="cp-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <div className="cp-modal__header">
                    <div><strong>Reports</strong><small> @{target.username}</small></div>
                    <button type="button" className="cp-modal__close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                {loading && <p className="cp-hint">Loading...</p>}
                {!loading && reports.length === 0 && <p className="cp-hint">This user has no reports.</p>}

                <ul className="cp-reports">
                    {reports.map((r) => (
                        <li key={r.id} className="cp-report">
                            <div className="cp-report__meta">
                                <strong>@{r.reporter.username}</strong>
                                <span className={`cp-chip ${r.status === 'pending' ? 'cp-chip--warn' : 'cp-chip--ok'}`}>{r.status}</span>
                                <small>{new Date(r.created_at).toLocaleString()}</small>
                            </div>
                            <p className="cp-report__reason">{r.reason}</p>
                        </li>
                    ))}
                </ul>

                {pending > 0 && (
                    <div className="cp-actions">
                        <button type="button" className="cp-btn" disabled={busy} onClick={markReviewed}>
                            Mark {pending} as reviewed
                        </button>
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}