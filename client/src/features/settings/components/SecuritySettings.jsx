import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDesktop, faMobileScreen } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../auth/useAuth';
import { useSessions } from '../hooks/useSessions';
import { timeAgo } from '../../../utils/timeAgo';

const isMobile = (device) => /Android|iOS/.test(device);

export default function SecuritySettings() {
    const { logout } = useAuth();
    const { sessions, loading, error, closingId, load, closeSession, closeOthers } = useSessions();
    const [showSessions, setShowSessions] = useState(false);

    const toggleSessions = () => {
        if (!showSessions) load(); // loads fresh data every time it opens
        setShowSessions((prev) => !prev);
    };

    const handleClose = async (session) => {
        const ok = await closeSession(session.id);
        if (ok && session.is_current) logout(); // closing this device = logging out
    };

    return (
        <section className="settings-card">
            <h3>Security and access</h3>
            <p className="settings-card__text">See where your account is signed in and close any session you don't recognize.</p>

            <button type="button" className="settings-btn" onClick={toggleSessions}>
                {showSessions ? 'Hide sessions' : 'Sessions'}
            </button>

            {showSessions && (
                <div className="sessions">
                    {loading && <p>Loading...</p>}
                    {error && <p className="settings-error">{error}</p>}

                    <ul className="sessions__list">
                        {sessions.map((s) => (
                            <li key={s.id} className="session">
                                <FontAwesomeIcon icon={isMobile(s.device) ? faMobileScreen : faDesktop} className="session__icon" />

                                <div className="session__info">
                                    <p className="session__device">
                                        {s.device}
                                        {s.is_current && <span className="session__badge">This device</span>}
                                    </p>
                                    <p className="session__meta">
                                        IP {s.ip_address || 'unknown'} · Active {timeAgo(s.last_used)} · Started {new Date(s.created_at).toLocaleDateString()}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="settings-btn settings-btn--danger"
                                    onClick={() => handleClose(s)}
                                    disabled={closingId !== null}
                                >
                                    {closingId === s.id ? '...' : s.is_current ? 'Log out' : 'Close'}
                                </button>
                            </li>
                        ))}
                    </ul>

                    {sessions.length > 1 && (
                        <button
                            type="button"
                            className="settings-btn settings-btn--danger"
                            onClick={closeOthers}
                            disabled={closingId !== null}
                        >
                            {closingId === 'others' ? '...' : 'Close all other sessions'}
                        </button>
                    )}
                </div>
            )}
        </section>
    );
}