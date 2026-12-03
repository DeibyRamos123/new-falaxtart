import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { banUser, commentBanUser, updateUserAdmin } from '../services/moderation.api';
import StatusChips from './StatusChips';

const BAN_OPTIONS = [
    { value: '1m', label: '1 minute (test)' },
    { value: '1d', label: '1 day' },
    { value: '1mo', label: '1 month' },
    { value: '1y', label: '1 year' },
    { value: 'permanent', label: 'Permanent' },
];
const COMMENT_OPTIONS = BAN_OPTIONS.filter((o) => o.value !== 'permanent');
const RANK = { user: 0, staff: 1, admin: 2 };

export default function UserModerationModal({ target, me, onClose, onUpdated, showToast }) {
    const [banChoice, setBanChoice] = useState('');
    const [commentChoice, setCommentChoice] = useState('');
    const [busy, setBusy] = useState(false);

    const canModerate = RANK[me.role] > RANK[target.role];
    const isAdmin = me.role === 'admin';
    const isSelf = me.id === target.id;
    const hasBan = target.ban.permanent || !!target.ban.until;
    const hasCommentBan = !!target.ban.comment_until;

    useEffect(() => {
        const handleKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [onClose]);

    const run = async (request, okMessage) => {
        try {
            setBusy(true);
            const { data } = await request();
            onUpdated(data);
            setBanChoice('');
            setCommentChoice('');
            showToast(okMessage);
        } catch (error) {
            showToast(error.response?.data?.message || 'The action failed', 'error');
        } finally {
            setBusy(false);
        }
    };

    const optionButtons = (options, choice, setChoice) => (
        <div className="cp-options">
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    className={`cp-option ${choice === o.value ? 'cp-option--active' : ''}`}
                    onClick={() => setChoice(o.value)}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );

    return createPortal(
        <div className="cp-overlay" onClick={onClose}>
            <div className="cp-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <div className="cp-modal__header">
                    <div>
                        <strong>{target.first_name || target.username}</strong>
                        <small> @{target.username}</small>
                    </div>
                    <button type="button" className="cp-modal__close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                <div className="cp-modal__status"><StatusChips ban={target.ban} /></div>

                {canModerate ? (
                    <>
                        <section className="cp-section">
                            <h4>Ban</h4>
                            <p className="cp-hint">Blocks publishing. A permanent ban also blocks the profile, comments and likes.</p>
                            {optionButtons(BAN_OPTIONS, banChoice, setBanChoice)}
                            <div className="cp-actions">
                                <button type="button" className="cp-btn cp-btn--danger" disabled={!banChoice || busy}
                                    onClick={() => run(() => banUser(target.id, banChoice), 'Ban applied')}>
                                    Apply ban
                                </button>
                                {hasBan && (
                                    <button type="button" className="cp-btn" disabled={busy}
                                        onClick={() => run(() => banUser(target.id, 'none'), 'Ban removed')}>
                                        Remove ban
                                    </button>
                                )}
                            </div>
                        </section>

                        <section className="cp-section">
                            <h4>Comment restriction</h4>
                            {optionButtons(COMMENT_OPTIONS, commentChoice, setCommentChoice)}
                            <div className="cp-actions">
                                <button type="button" className="cp-btn cp-btn--danger" disabled={!commentChoice || busy}
                                    onClick={() => run(() => commentBanUser(target.id, commentChoice), 'Restriction applied')}>
                                    Restrict comments
                                </button>
                                {hasCommentBan && (
                                    <button type="button" className="cp-btn" disabled={busy}
                                        onClick={() => run(() => commentBanUser(target.id, 'none'), 'Restriction removed')}>
                                        Remove restriction
                                    </button>
                                )}
                            </div>
                        </section>
                    </>
                ) : (
                    <p className="cp-hint">
                        {isSelf ? 'You cannot moderate yourself.' : 'You cannot ban or restrict users with your rank or higher.'}
                    </p>
                )}

                {isAdmin && (
                    <section className="cp-section">
                        <h4>Account (admin only)</h4>
                        <div className="cp-account">
                            <label>
                                Role{' '}
                                <select
                                    value={target.role}
                                    disabled={busy || isSelf}
                                    onChange={(e) => run(() => updateUserAdmin(target.id, { role: e.target.value }), 'Role updated')}
                                >
                                    <option value="user">Regular user</option>
                                    <option value="staff">Staff</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={target.premium}
                                    disabled={busy}
                                    onChange={(e) => run(() => updateUserAdmin(target.id, { premium: e.target.checked }), 'Premium updated')}
                                />{' '}
                                Premium
                            </label>
                        </div>
                    </section>
                )}
            </div>
        </div>,
        document.body
    );
}