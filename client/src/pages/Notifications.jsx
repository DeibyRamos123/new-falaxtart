import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNotifications, markNotificationsRead } from '../features/notifications/services/notifications.api';
import { getImageUrl } from '../utils/image';
import { timeAgo } from '../utils/timeAgo';
import '../features/notifications/styles/notifications.css';
import NotificationContent from '../features/notifications/components/NotificationContent';

export function Notifications() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await getNotifications();
                setItems(res.data); // keeps is_read as it was, to highlight the new ones
                await markNotificationsRead();
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <p>Cargando...</p>;

    return (
        <section className="notifications">
            <h2>Notificaciones</h2>

            {items.length === 0 ? (
                <p className="notifications__empty">No tienes notificaciones</p>
            ) : (
                <ul className="notifications__list">
                    {items.map((n) => (
                        <li key={n.id} className={`notification ${n.is_read ? '' : 'notification--unread'}`}>
                              <NotificationContent notification={n} className="notification__link" />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}