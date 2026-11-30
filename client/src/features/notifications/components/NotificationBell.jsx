import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';
import { useNotifications } from '../hooks/useNotifications';
import { getImageUrl } from '../../../utils/image';
import { timeAgo } from '../../../utils/timeAgo';
import '../styles/notificationBell.css';

export default function NotificationBell() {
    const { items, open, unreadCount, highlightIds, newIds, toggleMenu, closeMenu } = useNotifications();
    const wrapperRef = useRef(null);

    // close with a click outside or with Escape
    useEffect(() => {
        if (!open) return;

        const handleClick = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) closeMenu();
        };
        const handleKey = (e) => e.key === 'Escape' && closeMenu();

        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open, closeMenu]);

    return (
        <div className="notif" ref={wrapperRef}>
            <button
                type="button"
                className="notif__bell"
                onClick={toggleMenu}
                aria-label="Notificaciones"
                aria-expanded={open}
            >
                <FontAwesomeIcon icon={faBell} />
                {unreadCount > 0 && (
                    <span className="notif__badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
            </button>

            {open && (
                <div className="notif__menu" role="menu">
                    <div className="notif__header">Notificaciones</div>

                    <ul className="notif__list">
                        {items.length === 0 && (
                            <li className="notif__empty">No tienes notificaciones</li>
                        )}

                        {items.slice(0, 15).map((n, index) => {
                            const isNew = newIds.includes(n.id);
                            const animation = isNew ? 'notif__item--slide' : 'notif__item--enter';

                            return (
                                <li
                                    key={n.id}
                                    className={`notif__item ${animation} ${highlightIds.includes(n.id) ? 'notif__item--unread' : ''}`}
                                    style={isNew ? undefined : { animationDelay: `${Math.min(index, 8) * 50}ms` }}
                                >
                                    <Link
                                        to={`/profile/${n.actor.username}`}
                                        className="notif__link"
                                        onClick={closeMenu}
                                    >
                                        <img
                                            src={getImageUrl(n.actor.avatar)}
                                            alt=""
                                            className="notif__avatar"
                                        />
                                        <p className="notif__text">
                                            <strong>@{n.actor.username}</strong> empezó a seguirte
                                            <span className="notif__time">{timeAgo(n.created_at)}</span>
                                        </p>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    <Link to="/notifications" className="notif__all" onClick={closeMenu}>
                        Ver todas
                    </Link>
                </div>
            )}
        </div>
    );
}