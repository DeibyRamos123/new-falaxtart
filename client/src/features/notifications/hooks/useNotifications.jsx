import { useCallback, useEffect, useRef, useState } from 'react';
import { getNotifications, markNotificationsRead } from '../services/notifications.api';

const POLL_CLOSED_MS = 30000; // menu closed: check every 30s
const POLL_OPEN_MS = 8000;    // menu open: check every 8s

export function useNotifications() {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [highlightIds, setHighlightIds] = useState([]); // unread ones, highlighted while open
    const [newIds, setNewIds] = useState([]);             // arrived while open -> slide animation

    const knownIds = useRef(null); // null until the first load
    const openRef = useRef(false);

    // while the menu is open, everything counts as read
    const normalize = (data) =>
        openRef.current ? data.map((n) => ({ ...n, is_read: true })) : data;

    const fetchNotifications = useCallback(async () => {
        try {
            const { data } = await getNotifications();

            // first load: nothing is "new", just remember what exists
            if (knownIds.current === null) {
                knownIds.current = new Set(data.map((n) => n.id));
                setItems(normalize(data));
                return;
            }

            const fresh = data.filter((n) => !knownIds.current.has(n.id));
            fresh.forEach((n) => knownIds.current.add(n.id));

            if (fresh.length > 0 && openRef.current) {
                const freshIds = fresh.map((n) => n.id);
                setNewIds((prev) => [...prev, ...freshIds]);
                setHighlightIds((prev) => [...prev, ...freshIds]);
                markNotificationsRead().catch(() => {});
            }

            setItems(normalize(data));
        } catch {
            /* not logged in or network error */
        }
    }, []);

    // polling: faster while the menu is open
    useEffect(() => {
        openRef.current = open;
        fetchNotifications();
        const interval = setInterval(fetchNotifications, open ? POLL_OPEN_MS : POLL_CLOSED_MS);
        return () => clearInterval(interval);
    }, [open, fetchNotifications]);

    const openMenu = () => {
        const unread = items.filter((n) => !n.is_read).map((n) => n.id);
        setHighlightIds(unread);
        setNewIds([]);
        openRef.current = true;
        setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setOpen(true);
        if (unread.length > 0) markNotificationsRead().catch(() => {});
    };

    const closeMenu = () => {
        openRef.current = false;
        setOpen(false);
        setNewIds([]);
        setHighlightIds([]);
    };

    const toggleMenu = () => (open ? closeMenu() : openMenu());

    const unreadCount = open ? 0 : items.filter((n) => !n.is_read).length;

    return { items, open, unreadCount, highlightIds, newIds, toggleMenu, closeMenu };
}